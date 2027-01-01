import { expect, it, vi } from 'vitest'

import { handle, tick } from '../../src/lib/statistics/api'
import {
  createUpdateCheckCache,
  handleUpdateCheck,
  updateCheckPath,
  type UpdateCheckCache,
} from '../../src/lib/update-check'
import { DAY } from '../../src/lib/statistics/time'
import { temporaryFile, testDatabase } from './db'

const start = Date.UTC(2026, 1, 1, 12) / 1000
const instanceId = 'c5a38276-8ade-4ead-bb42-f3262f73dc89'
const otherInstanceId = 'd7af45c0-27a4-4aef-8953-fdcf6a27046d'
const info = {
  id: instanceId,
  version: 'v0.3.16',
  edition: 'core',
  arch: 'amd64',
  os: 'linux',
}
const release = {
  tag_name: 'v0.4.0',
  name: 'LinkSense v0.4.0',
  body: 'Update notes.',
  draft: false,
  prerelease: false,
  published_at: '2026-02-01T11:00:00.000Z',
  html_url: 'https://github.com/LingX-AI/linksense/releases/tag/v0.4.0',
}
const config = {
  SIGNING_KEY: 'a'.repeat(64),
  IMPORT_TOKEN: 'b'.repeat(64),
  REQUEST_LIMIT: '100',
  DAILY_LIMIT: '100',
  TRUST_PROXY: 'true',
}

function github(body: unknown = release, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function request(
  body: unknown,
  address = '192.0.2.17',
  headers: Record<string, string> = {},
  path = updateCheckPath,
) {
  return new Request('https://linksense.org' + path, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-real-ip': address,
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function setup(
  overrides: Partial<{
    now: number
    cache: UpdateCheckCache
    fetch: typeof fetch
    config: Record<string, string | undefined>
    db: ReturnType<typeof testDatabase> | null
  }> = {},
) {
  const db = overrides.db === undefined ? testDatabase() : overrides.db
  let now = overrides.now ?? start
  const transport = overrides.fetch ?? vi.fn(async () => github())
  const cache = overrides.cache ?? createUpdateCheckCache()
  const env = { ...config, ...overrides.config }
  return {
    db,
    transport,
    at: (seconds: number) => {
      now = seconds
    },
    send: (body: unknown = info, address = '192.0.2.17') =>
      handleUpdateCheck(request(body, address), db, {
        now: () => now,
        cache,
        fetch: transport,
        config: env,
      }),
    raw: (req: Request) =>
      handleUpdateCheck(req, db, {
        now: () => now,
        cache,
        fetch: transport,
        config: env,
      }),
  }
}

it('feeds the existing dashboard snapshot and deduplicates by instance ID', async () => {
  const api = setup()
  const first = await api.send()
  const second = await api.send(info)
  const third = await api.send(info, '192.0.2.18')
  const other = await api.send({ ...info, id: otherInstanceId })

  for (const response of [first, second, third, other]) {
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
  }
  expect(api.transport).toHaveBeenCalledTimes(1)

  await tick(api.db!, start + 60)
  const summary = await handle(
    new Request('https://linksense.org/api/stats/v1/summary/'),
    api.db,
    config,
    () => start + 60,
  )
  expect(await summary.json()).toMatchObject({
    total: 2,
    today: 2,
    running_7d: 2,
    running_30d: 2,
  })
  const distributionsResponse = await handle(
    new Request('https://linksense.org/api/stats/v1/distributions/'),
    api.db,
    config,
    () => start + 60,
  )
  expect(
    api.db?.$client
      .prepare('SELECT id FROM installations ORDER BY first_seen')
      .raw()
      .all(),
  ).toHaveLength(2)
  expect((await distributionsResponse.json()).edition).toBeNull()
  api.at(start + 120)
  for (let index = 0; index < 3; index += 1) {
    await api.send({
      ...info,
      id: `c5a38276-8ade-4ead-bb42-f3262f73dc8${index}`,
    })
  }
  await tick(api.db!, start + 120)
  const populated = await handle(
    new Request('https://linksense.org/api/stats/v1/distributions/'),
    api.db,
    config,
    () => start + 120,
  )
  expect((await populated.json()).edition).toEqual({ core: 5 })
  const rows = JSON.stringify(
    api.db?.$client.prepare('SELECT * FROM installations').raw().all(),
  )
  expect(rows).not.toContain(instanceId)
  expect(rows).not.toContain(otherInstanceId)
})

it('cleans up inactive installations after 90 days without recounting them on return', async () => {
  const api = setup()
  await api.send()
  api.at(start + 10 * DAY)
  await api.send()
  api.at(start + 40 * DAY)
  await api.send({ ...info, id: otherInstanceId }, '192.0.2.99')
  const afterFirstExpiry = start + 105 * DAY
  api.at(afterFirstExpiry)
  await tick(api.db!, afterFirstExpiry)

  expect(
    api.db?.$client
      .prepare('SELECT id, version FROM installations')
      .raw()
      .all(),
  ).toHaveLength(1)
  await api.send({ ...info, version: 'v0.4.0' })
  await tick(api.db!, afterFirstExpiry + 60)

  const summary = await handle(
    new Request('https://linksense.org/api/stats/v1/summary/'),
    api.db,
    config,
    () => afterFirstExpiry + 60,
  )
  expect(await summary.json()).toMatchObject({
    total: 2,
    today: 0,
    running_7d: 1,
    running_30d: 1,
  })
  expect(
    api.db?.$client
      .prepare('SELECT version FROM installations ORDER BY version')
      .raw()
      .all(),
  ).toEqual([['v0.3.16'], ['v0.4.0']])
})

it('caps first-time daily counts and keeps running counts within cumulative totals', async () => {
  const api = setup({ config: { ...config, DAILY_LIMIT: '2' } })
  await api.send({ ...info, id: '00000000-0000-4000-8000-000000000001' })
  await api.send({ ...info, id: '00000000-0000-4000-8000-000000000002' })
  const capped = await api.send({
    ...info,
    id: '00000000-0000-4000-8000-000000000003',
  })
  expect(capped.status).toBe(200)
  await tick(api.db!, start + 60)
  const summary = await handle(
    new Request('https://linksense.org/api/stats/v1/summary/'),
    api.db,
    config,
    () => start + 60,
  )
  expect(await summary.json()).toMatchObject({
    total: 2,
    today: 2,
    running_7d: 2,
    running_30d: 2,
  })
})

it('restores a known instance after cleanup even when the daily limit is full', async () => {
  const api = setup({ config: { DAILY_LIMIT: '1' } })
  await api.send()
  const later = start + 91 * DAY
  await tick(api.db!, later)
  api.at(later)
  await api.send({ ...info, id: otherInstanceId })
  expect((await api.send()).status).toBe(200)
  await tick(api.db!, later + 60)
  const summary = await handle(
    new Request('https://linksense.org/api/stats/v1/summary/'),
    api.db,
    config,
    () => later + 60,
  )
  expect(await summary.json()).toMatchObject({
    today: 1,
    total: 2,
    running_30d: 2,
  })
})

it('rejects invalid paths, methods, bodies and content types without recording', async () => {
  const api = setup()
  const badRequests = [
    request({ ...info, unexpected: true }),
    request({ ...info, id: 'not-a-uuid' }),
    request({ ...info, version: 'bad' }),
    request({ ...info, edition: 'enterprise' }),
    request('{'),
    request(info, '192.0.2.17', { 'content-type': 'text/plain' }),
    request('x'.repeat(1100)),
    new Request('https://linksense.org' + updateCheckPath + '?x=1', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(info),
    }),
    new Request('https://linksense.org' + updateCheckPath, { method: 'GET' }),
    request(info, '192.0.2.17', {}, '/api/update/check'),
  ]
  const expectedStatuses = [400, 400, 400, 400, 400, 415, 413, 400, 404, 404]
  for (const [index, req] of badRequests.entries()) {
    const response = await api.raw(req)
    expect(response.status).toBe(expectedStatuses[index])
    expect(response.headers.get('cache-control')).toBe('no-store')
  }
  expect(api.transport).not.toHaveBeenCalled()
  expect(
    api.db?.$client.prepare('SELECT count(*) FROM installations').raw().get(),
  ).toEqual([0])
  expect(
    api.db?.$client.prepare('SELECT count(*) FROM update_dedup').raw().get(),
  ).toEqual([0])
})

it('still serves update checks when rate limited, storage is broken or config is incomplete', async () => {
  const api = setup({ config: { ...config, REQUEST_LIMIT: '1' } })
  for (let i = 0; i < 5; i++) expect((await api.send()).status).toBe(200)
  const limited = await api.send({ ...info, id: otherInstanceId })
  expect(limited.status).toBe(200)
  expect(limited.headers.get('cache-control')).toBe('no-store')
  expect(
    api.db!.$client.prepare('SELECT count(*) FROM installations').pluck().get(),
  ).toBe(1)
  // Isolated limiter bucket never touches legacy /api/stats/v1 rate limits.
  const legacyBucketRows = api.db!.$client
    .prepare('SELECT bucket FROM limits')
    .raw()
    .all()
  expect(legacyBucketRows.length).toBeGreaterThanOrEqual(1)
  const legacyPermit = () =>
    new Request('https://linksense.org/api/stats/v1/permits/', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer ' + 'c'.repeat(64),
        'x-real-ip': '192.0.2.17',
      },
      body: JSON.stringify({ id: otherInstanceId }),
    })
  expect(
    (await handle(legacyPermit(), api.db, { ...config, REQUEST_LIMIT: '1' }, () => start)).status,
  ).toBe(200)
  expect(
    (await handle(legacyPermit(), api.db, { ...config, REQUEST_LIMIT: '1' }, () => start + 1)).status,
  ).toBe(429)

  const brokenDb = testDatabase()
  brokenDb.$client.exec('DROP TABLE installations')
  const degraded = setup({ db: brokenDb })
  const response = await degraded.send()
  expect(response.status).toBe(200)
  expect((await response.json()).version).toBe('v0.4.0')

  const noConfig = setup({ config: { SIGNING_KEY: 'bad' } })
  expect((await noConfig.send()).status).toBe(200)
  expect(
    noConfig.db?.$client.prepare('SELECT count(*) FROM installations').raw().get(),
  ).toEqual([0])
})

it.each([
  ['STATS_REQUEST_LIMIT', '0'],
  ['STATS_SIGNING_KEY', '中'.repeat(64)],
])('serves updates with statistics disabled when Next starts with invalid %s', async (setting, value) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    vi.resetModules()
    vi.stubGlobal('linkSenseStatistics', {})
    vi.stubGlobal('fetch', vi.fn(async () => github()))
    vi.stubEnv('NEXT_RUNTIME', 'nodejs')
    vi.stubEnv('STATS_DATABASE_PATH', temporaryFile())
    for (const [key, value] of Object.entries(config)) {
      vi.stubEnv('STATS_' + key, value)
    }
    vi.stubEnv(setting, value)
    const { register } = await import('../../src/instrumentation')
    await register()
    const { statisticsRequest, updateCheckRequest } =
      await import('../../src/lib/statistics/runtime')
    const summary = new Request('https://linksense.org/api/stats/v1/summary/')
    expect((await statisticsRequest(summary)).status).toBe(503)
    expect((await updateCheckRequest(request(info))).status).toBe(200)
    expect(log.mock.calls).toEqual([['Invalid statistics configuration']])
  } finally {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    log.mockRestore()
  }
})

it('maps upstream GitHub failures and oversized responses without leaking bodies', async () => {
  const rateLimited = setup({
    fetch: vi.fn().mockResolvedValue(
      new Response('too many', {
        status: 403,
        headers: { 'x-ratelimit-remaining': '0' },
      }),
    ),
  })
  const limited = await rateLimited.send()
  expect(limited.status).toBe(429)
  expect(await limited.json()).toEqual({ error: 'rate_limited' })

  const oversized = setup({
    fetch: vi.fn().mockResolvedValue(new Response('x'.repeat(1_000_001))),
  })
  const invalid = await oversized.send()
  expect(invalid.status).toBe(502)
  expect(await invalid.json()).toEqual({ error: 'invalid_response' })

  const offline = setup({
    fetch: vi.fn().mockRejectedValue(new Error('offline secret detail')),
  })
  const unavailable = await offline.send()
  expect(unavailable.status).toBe(503)
  expect(JSON.stringify(await unavailable.json())).not.toContain('secret')
})

it('gives GitHub three seconds before falling back to a cached release', async () => {
  const timeout = vi.spyOn(AbortSignal, 'timeout')
  try {
    const fetch = vi.fn().mockResolvedValueOnce(github())
    const api = setup({ fetch })
    await api.send()
    api.at(start + 301)
    fetch.mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'))
    expect((await api.send()).status).toBe(200)
    expect(timeout).toHaveBeenLastCalledWith(3_000)
    expect(fetch.mock.calls[1]?.[1].signal).toBe(timeout.mock.results.at(-1)?.value)
  } finally {
    timeout.mockRestore()
  }
})

it('starts cache lifetime and backoff when the upstream request finishes', async () => {
  const fetch = vi.fn()
  const api = setup({ fetch })
  fetch.mockImplementationOnce(async () => {
    api.at(start + 2)
    return github()
  })
  expect((await api.send()).status).toBe(200)
  api.at(start + 301)
  expect((await api.send()).status).toBe(200)
  expect(fetch).toHaveBeenCalledTimes(1)
  fetch.mockImplementationOnce(async () => {
    api.at(start + 305)
    throw new Error('offline')
  })
  api.at(start + 302)
  expect((await api.send()).status).toBe(200)
  api.at(start + 334)
  expect((await api.send()).status).toBe(200)
  expect(fetch).toHaveBeenCalledTimes(2)
  api.at(start + 335)
  fetch.mockResolvedValueOnce(github())
  expect((await api.send()).status).toBe(200)
  expect(fetch).toHaveBeenCalledTimes(3)
})

it('backs off on outage and never returns a release older than ten minutes', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(github())
    .mockRejectedValue(new Error('offline'))
  const api = setup({ fetch })
  expect((await api.send()).status).toBe(200)
  api.at(start + 600)
  expect((await api.send()).status).toBe(200)
  api.at(start + 620)
  expect((await api.send()).status).toBe(503)
  expect(fetch).toHaveBeenCalledTimes(2)
  api.at(start + 630)
  expect((await api.send()).status).toBe(503)
  expect(fetch).toHaveBeenCalledTimes(3)
  api.at(start + 660)
  fetch.mockResolvedValueOnce(github())
  expect((await api.send()).status).toBe(200)
})
