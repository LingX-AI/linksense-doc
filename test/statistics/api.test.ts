import { randomBytes } from 'node:crypto'
import { expect, it, vi } from 'vitest'
import { z } from 'zod'
import { handle, tick } from '../../src/lib/statistics/api'
import { handleUpdateCheck, updateCheckPath } from '../../src/lib/update-check'

import { token } from '../../src/lib/statistics/registration'
import { DAY, utcDay } from '../../src/lib/statistics/time'
import { testDatabase } from './db'

const start = Date.UTC(2026, 1, 1, 12) / 1000
const secret = () => randomBytes(32).toString('hex')
const info = { edition: 'core', arch: 'amd64', os: 'linux', version: 'v0.3.16' }
const client = () => ({ id: crypto.randomUUID(), bearer: secret() })
type Client = ReturnType<typeof client>
const address = '192.0.2.17'

async function service() {
  const db = testDatabase()
  const env = {
    SIGNING_KEY: secret(),
    IMPORT_TOKEN: secret(),
    REQUEST_LIMIT: '100',
    DAILY_LIMIT: '100',
  }
  let now = start
  const request = (path: string, init?: RequestInit) =>
    handle(
      new Request('https://stats.invalid' + path, init),
      db,
      env,
      () => now,
    )
  const get = (path: string) => request(path)
  const send = (
    method: string,
    path: string,
    bearer: string | null,
    body: unknown,
    headers = {},
  ) =>
    request('/api/stats/v1/' + path.replace(/^([^?]+)/, '$1/'), {
      method,
      body: typeof body === 'string' ? body : JSON.stringify(body),
      headers: {
        'x-real-ip': address,
        'content-type': 'application/json',
        ...(bearer && { authorization: 'Bearer ' + bearer }),
        ...headers,
      },
    })
  const permit = async ({ id, bearer }: Client) => {
    const response = await send('POST', 'permits', bearer, { id })
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    return z
      .strictObject({ permit: token, expires: z.literal(now + 300) })
      .parse(await response.json()).permit
  }
  const commit = ({ id, bearer }: Client, grant: string, receipt?: string) =>
    send('POST', 'registrations', bearer, {
      id,
      permit: grant,
      receipt,
      ...info,
    })
  const enroll = async (instance: Client, receipt?: string) => {
    const grant = await permit(instance)
    const response = await commit(instance, grant, receipt)
    expect(response.status).toBe(200)
    return z.strictObject({ receipt: token }).parse(await response.json())
      .receipt
  }
  const pulse = ({ id, bearer }: Client) =>
    send('PUT', 'heartbeat', bearer, { id, ...info })
  const revoke = ({ id, bearer }: Client) =>
    send('DELETE', 'registration', bearer, { id })
  const publish = () => tick(db, now)
  const at = (offset: number) => {
    now = start + offset
  }
  return {
    db,
    env,
    at,
    get,
    send,
    permit,
    commit,
    enroll,
    pulse,
    revoke,
    publish,
  }
}

it('A01 follows all eight D0–D91 checkpoints, including two replicas, recovery and a delayed delete', async () => {
  const api = await service()
  const a = client()
  const b = client()
  const check = async (
    total: number,
    today: number,
    running_7d: number,
    running_30d: number,
  ) => {
    await api.publish()
    const response = await api.get('/api/stats/v1/summary/')
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      status: 'ok',
      total,
      today,
      running_7d,
      running_30d,
    })
  }

  const grant = await api.permit(a)
  const response = await Promise.all([
    api.commit(a, grant),
    api.commit(a, grant),
  ])
  expect(response.map((r) => r.status)).toEqual([200, 200])
  const receipt = await api.enroll(b)
  await check(2, 2, 2, 2)
  api.at(DAY)
  expect((await api.commit(a, grant)).status).toBe(200)
  await check(2, 0, 2, 2)
  api.at(8 * DAY)
  expect((await api.pulse(a)).status).toBe(204)
  await check(2, 0, 1, 2)
  api.at(31 * DAY)
  await check(2, 0, 0, 1)
  api.at(91 * DAY)
  await check(2, 0, 0, 0)
  expect(
    api.db.$client.prepare('SELECT id FROM installations').raw().all(),
  ).toEqual([[a.id]])

  api.at(91 * DAY + 900)
  expect(await api.enroll(b, receipt)).toBe(receipt)
  await check(2, 0, 1, 1)
  api.at(91 * DAY + 1800)
  expect(await (await api.revoke(b)).json()).toEqual({ receipt })
  expect((await api.pulse(b)).status).toBe(403)
  await check(2, 0, 0, 0)
  api.at(91 * DAY + 2700)
  const fresh = { ...b, bearer: secret() }
  expect(await api.enroll(fresh, receipt)).toBe(receipt)
  expect((await api.revoke(b)).status).toBe(403)
  expect((await api.pulse(fresh)).status).toBe(204)
  await check(2, 0, 1, 1)
  expect(api.db.$client.prepare('SELECT * FROM daily').raw().all()).toEqual([
    [utcDay(start), 2],
  ])
})

it('A03 rejects extra fields, invalid values and credentials without changing the active row', async () => {
  const { db, env, get, send, pulse, revoke, enroll } = await service()
  const a = client()
  const foreign = { ...a, bearer: secret() }
  const receipt = await enroll(a)
  const original = db.$client.prepare('SELECT * FROM installations').get()
  const payload = { id: a.id, ...info }
  for (const fields of [
    { id: 'abc' },
    { id: a.id.replace(/^./, 'A') },
    { os: 'windows' },
    { edition: 'pro' },
    { arch: 'x64' },
    { version: 'v9999999.1.1' },
    { version: 'v1.2.3\n' },
    { user: 'unexpected' },
    { last_seen: 1 },
    { receipt },
    { test: true },
  ]) {
    const response = await send('PUT', 'heartbeat', a.bearer, {
      ...payload,
      ...fields,
    })
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'invalid_request' })
  }
  expect((await send('PUT', 'heartbeat', null, payload)).status).toBe(401)
  expect(
    (await send('DELETE', 'registration', null, { id: a.id })).status,
  ).toBe(401)
  expect(
    (await send('POST', 'permits', foreign.bearer, { id: a.id })).status,
  ).toBe(403)
  expect((await pulse(foreign)).status).toBe(403)
  expect((await revoke(foreign)).status).toBe(403)
  expect((await send('PUT', 'heartbeat?bad=1', a.bearer, payload)).status).toBe(
    400,
  )
  expect((await send('PUT', 'heartbeat', a.bearer, '{')).status).toBe(400)
  expect(
    (
      await send('PUT', 'heartbeat', a.bearer, payload, {
        'content-type': 'text/plain',
      })
    ).status,
  ).toBe(415)
  expect(
    (
      await send('PUT', 'heartbeat', a.bearer, 'x'.repeat(1025), {
        'content-length': '2',
      })
    ).status,
  ).toBe(413)
  expect((await get('/api/stats/v1/installations/' + a.id)).status).toBe(404)
  expect(db.$client.prepare('SELECT * FROM installations').get()).toEqual(
    original,
  )
  await enroll(client())
  expect(
    (
      await send('PUT', 'heartbeat', a.bearer, {
        ...payload,
        edition: 'full',
        version: 'v0.0.0',
        arch: 'unknown',
        os: 'unknown',
      })
    ).status,
  ).toBe(204)
  expect(
    db.$client
      .prepare('SELECT edition, version FROM installations WHERE id=?')
      .bind(a.id)
      .raw()
      .all(),
  ).toEqual([['full', 'unknown']])
  env.SIGNING_KEY = ''
  expect((await pulse(a)).status).toBe(503)
})

it('A04 enforces a shared minute bucket and keeps withdrawal available during a burst', async () => {
  const { env, db, at, enroll, pulse, revoke, publish } = await service()
  env.REQUEST_LIMIT = '3'
  const a = client()
  await enroll(a)
  const results = await Promise.all([pulse(a), pulse(a), pulse(a)])
  expect(results.map((r) => r.status).sort((l, r) => l - r)).toEqual([
    204, 429, 429,
  ])
  expect(
    results.find((r) => r.status === 429)?.headers.get('retry-after'),
  ).toBe('60')
  expect((await revoke(a)).status).toBe(200)
  at(60)
  expect((await pulse(a)).status).toBe(403)
  at(120)
  await publish()
  expect(db.$client.prepare('SELECT * FROM limits').get()).toBeUndefined()
})

it('A04 stops a concurrent growth spike, allows replay and recovery, and resumes on the next UTC day', async () => {
  const { env, db, at, permit, commit, enroll, revoke } = await service()
  env.DAILY_LIMIT = '1'
  const instances = [client(), client()]
  const attempts = await Promise.all(
    instances.map(async (instance) => {
      const grant = await permit(instance)
      return { instance, grant, response: await commit(instance, grant) }
    }),
  )
  expect(attempts.map((x) => x.response.status).sort((l, r) => l - r)).toEqual([
    200, 429,
  ])
  const winner = attempts.find((x) => x.response.ok)
  const paused = attempts.find((x) => !x.response.ok)
  if (!winner || !paused) {
    throw new Error('Unexpected cap result')
  }
  const { receipt } = z
    .object({ receipt: token })
    .parse(await winner.response.json())
  expect((await commit(winner.instance, winner.grant)).status).toBe(200)
  expect((await commit(paused.instance, paused.grant, receipt)).status).toBe(
    403,
  )
  await revoke(winner.instance)
  await enroll({ ...winner.instance, bearer: secret() }, receipt)
  expect(
    db.$client.prepare('SELECT COUNT(*) AS n FROM installations').pluck().get(),
  ).toBe(1)
  at(DAY)
  await enroll(paused.instance)
  expect(
    db.$client.prepare('SELECT new_count FROM daily ORDER BY day').raw().all(),
  ).toEqual([[1], [1]])
})

it('A06 authenticates the four-platform import independently and keeps registration totals separate', async () => {
  const { db, env, at, send, get, publish, enroll } = await service()
  const a = client()
  await enroll(a)
  const counts = {
    'linux-amd64': 1,
    'linux-arm64': 2,
    'darwin-amd64': 3,
    'darwin-arm64': 4,
  }
  const batch = { day: utcDay(start), counts }
  expect((await send('PUT', 'downloads', null, batch)).status).toBe(401)
  expect((await send('PUT', 'downloads', a.bearer, batch)).status).toBe(403)
  expect(
    (await send('POST', 'permits', env.IMPORT_TOKEN, { id: a.id })).status,
  ).toBe(403)
  expect(
    (await send('PUT', 'downloads', env.IMPORT_TOKEN, { ...batch, logs: [] }))
      .status,
  ).toBe(400)
  expect(db.$client.prepare('SELECT * FROM downloads').get()).toBeUndefined()
  for (let i = 0; i < 2; i++) {
    expect(
      (await send('PUT', 'downloads', env.IMPORT_TOKEN, batch)).status,
    ).toBe(204)
  }
  at(DAY)
  await publish()
  expect(await (await get('/api/stats/v1/downloads/')).json()).toMatchObject({
    days: [
      { day: batch.day, requests: 10 },
      { day: utcDay(start + DAY), requests: null },
    ],
  })
  expect(await (await get('/api/stats/v1/summary/')).json()).toMatchObject({
    total: 1,
    today: 0,
  })
})

it('A07 recovers a lost confirmation on withdrawal and blocks delayed commits from both authorizations', async () => {
  const { db, permit, commit, pulse, revoke } = await service()
  const a = client()
  const grant = await permit(a)
  expect((await commit(a, grant)).status).toBe(200)
  const { receipt } = z
    .object({ receipt: token })
    .parse(await (await revoke(a)).json())
  expect((await revoke(a)).status).toBe(200)
  expect((await commit(a, grant)).status).toBe(403)
  const b = { ...a, bearer: secret() }
  const second = await permit(b)
  expect((await commit(b, second, receipt)).status).toBe(200)
  expect((await revoke(b)).status).toBe(200)
  expect((await commit(b, second, receipt)).status).toBe(403)
  expect((await pulse(a)).status).toBe(403)
  expect((await pulse(b)).status).toBe(403)
  expect(
    db.$client.prepare('SELECT * FROM installations').get(),
  ).toBeUndefined()
  expect(db.$client.prepare('SELECT * FROM permits').get()).toBeUndefined()
  expect(db.$client.prepare('SELECT new_count FROM daily').raw().all()).toEqual(
    [[1]],
  )
})

it('A02 recognizes two independent permits for the same authorization without refreshing its last contact', async () => {
  const { db, permit, commit, at } = await service()
  const a = client()
  const grants = await Promise.all([permit(a), permit(a)])
  const responses = await Promise.all(grants.map((value) => commit(a, value)))
  expect(responses.map((r) => r.status)).toEqual([200, 200])
  expect(await responses[0]?.json()).toEqual(await responses[1]?.json())
  at(10)
  const again = await permit(a)
  expect((await commit(a, again)).status).toBe(200)
  expect(
    db.$client.prepare('SELECT last_seen FROM installations').raw().all(),
  ).toEqual([[start]])
  expect(db.$client.prepare('SELECT new_count FROM daily').raw().all()).toEqual(
    [[1]],
  )
  expect(db.$client.prepare('SELECT * FROM permits').get()).toBeUndefined()
})

it('A03 refuses a foreign credential while a permit is pending', async () => {
  const { permit, commit, revoke } = await service()
  const a = client()
  const grant = await permit(a)
  expect((await revoke({ ...a, bearer: secret() })).status).toBe(403)
  expect((await commit(a, grant)).status).toBe(200)
})

it('A05 clears a 90-day record and its still-valid permits at the exact boundary', async () => {
  const { db, at, enroll, pulse, permit, commit, publish } = await service()
  const a = client()
  await enroll(a)
  at(90 * DAY - 1)
  await publish()
  expect(
    db.$client.prepare('SELECT COUNT(*) AS n FROM installations').pluck().get(),
  ).toBe(1)
  const late = await permit(a)
  at(90 * DAY)
  expect((await pulse(a)).status).toBe(403)
  await publish()
  expect((await commit(a, late)).status).toBe(403)
  expect(
    db.$client.prepare('SELECT * FROM installations').get(),
  ).toBeUndefined()
  expect(db.$client.prepare('SELECT * FROM permits').get()).toBeUndefined()
  expect(db.$client.prepare('SELECT new_count FROM daily').raw().all()).toEqual(
    [[1]],
  )
})

it.each(['v1', 'mixed'])('A05 restores a quarantined %s backup without reviving withdrawn rows', async (source) => {
  const api = await service()
  const mixed = source === 'mixed'
  const id = crypto.randomUUID()
  const check = (target: typeof api, now: number) =>
    handleUpdateCheck(
      new Request('https://stats.invalid' + updateCheckPath, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, ...info }),
      }),
      target.db,
      {
        now: () => now,
        config: target.env,
        cache: {},
        fetch: async () => new Response(null, { status: 503 }),
      },
    )
  const a = client()
  const grant = await api.permit(a)
  expect((await api.commit(a, grant)).status).toBe(200)
  const waiting = client()
  const pending = await api.permit(waiting)
  if (mixed) expect((await check(api, start)).status).toBe(503)
  const counts = {
    'linux-amd64': 1,
    'linux-arm64': 0,
    'darwin-amd64': 0,
    'darwin-arm64': 0,
  }
  await api.send('PUT', 'downloads', api.env.IMPORT_TOKEN, {
    day: utcDay(start),
    counts,
  })
  await api.publish()

  // Capture every application table at one instant, before the withdrawal.
  const tables = [
    'daily',
    'samples',
    'downloads',
    'installations',
    'permits',
    'snapshot',
    'limits',
  ]
  if (mixed) tables.push('update_dedup')
  const image = api.db.transaction(() =>
    Object.fromEntries(
      tables.map((t) => [
        t,
        api.db.$client
          .prepare<[], Record<string, string | number>>('SELECT * FROM ' + t)
          .all(),
      ] as const),
    ),
  )
  expect(image.installations).toHaveLength(mixed ? 2 : 1)
  expect(image.installations).toContainEqual(expect.objectContaining({ id: a.id }))
  expect(image.permits).toMatchObject([{ id: waiting.id }])
  expect(image.snapshot).toHaveLength(1)
  const backup = JSON.stringify(image)
  for (const value of [
    id,
    address,
    a.bearer,
    grant,
    pending,
    waiting.bearer,
    api.env.SIGNING_KEY,
    api.env.IMPORT_TOKEN,
  ]) {
    expect(backup.includes(value)).toBe(false)
  }
  expect((await api.revoke(a)).status).toBe(200)
  expect((await api.revoke(waiting)).status).toBe(200)

  const restored = await service()
  restored.env.SIGNING_KEY = api.env.SIGNING_KEY
  restored.at(DAY)
  const { daily, samples, downloads } = image
  const dedup = mixed ? image.update_dedup : []
  if (!daily || !samples || !downloads || !dedup) {
    throw new Error('Incomplete backup')
  }
  const db = restored.db
  db.transaction(() =>
    [
      ...dedup.map((row) =>
        db.$client
          .prepare('INSERT INTO update_dedup(id, first_seen) VALUES (?,?)')
          .bind(row.id, row.first_seen),
      ),
      ...daily.map((row) =>
        db.$client
          .prepare('INSERT INTO daily(day, new_count) VALUES (?,?)')
          .bind(row.day, row.new_count),
      ),
      ...samples.map((row) =>
        db.$client
          .prepare(
            'INSERT INTO samples(day, sampled_at, running_7d, running_30d) VALUES (?,?,?,?)',
          )
          .bind(row.day, row.sampled_at, row.running_7d, row.running_30d),
      ),
      ...downloads.map((row) =>
        db.$client
          .prepare(
            'INSERT INTO downloads(day, platform, requests, updated_at) VALUES (?,?,?,?)',
          )
          .bind(row.day, row.platform, row.requests, row.updated_at),
      ),
    ].forEach((statement) => statement.run()),
  )
  expect((await restored.get('/api/stats/v1/summary/')).status).toBe(503)
  expect((await restored.pulse(a)).status).toBe(403)
  expect((await restored.commit(a, grant)).status).toBe(403)
  expect((await restored.commit(waiting, pending)).status).toBe(403)
  await restored.publish()
  expect(
    await (await restored.get('/api/stats/v1/summary/')).json(),
  ).toMatchObject({
    total: mixed ? 2 : 1,
    today: 0,
    running_7d: 0,
    running_30d: 0,
  })
  expect(
    await (await restored.get('/api/stats/v1/downloads/')).json(),
  ).toMatchObject({
    days: [{ requests: 1 }, { requests: null }],
  })
  expect(
    db.$client.prepare('SELECT * FROM installations').get(),
  ).toBeUndefined()
  expect(db.$client.prepare('SELECT * FROM permits').get()).toBeUndefined()
  if (mixed) {
    await check(restored, start + DAY)
    restored.at(DAY + 1)
    await restored.publish()
    expect(
      await (await restored.get('/api/stats/v1/summary/')).json(),
    ).toMatchObject({ total: 2, today: 0, running_30d: 1 })
  }
})

it('A05 returns only a generic error on a storage fault and does not log requests or exceptions', async () => {
  const { db, permit, commit } = await service()
  const a = client()
  const grant = await permit(a)
  db.$client
    .prepare(
      `CREATE TRIGGER fault BEFORE INSERT ON daily
    BEGIN SELECT RAISE(ABORT, 'internal test marker'); END`,
    )
    .run()
  const calls = (['log', 'error', 'warn', 'info', 'debug'] as const).map(
    (name) => vi.spyOn(console, name),
  )
  try {
    const failure = await commit(a, grant)
    expect(failure.status).toBe(503)
    expect(await failure.json()).toEqual({ error: 'unavailable' })
    expect(calls.every((call) => !call.mock.calls.length)).toBe(true)
  } finally {
    vi.restoreAllMocks()
  }
})

it('A01 excludes the exact 7- and 30-day boundaries but counts a contact one second later', async () => {
  const { at, enroll, publish, get } = await service()
  await enroll(client())
  const cases = [
    [7 * DAY - 1, 1, 1],
    [7 * DAY, 0, 1],
    [30 * DAY - 1, 0, 1],
    [30 * DAY, 0, 0],
  ] as const
  for (const [offset, running_7d, running_30d] of cases) {
    at(offset)
    await publish()
    expect(await (await get('/api/stats/v1/summary/')).json()).toMatchObject({
      total: 1,
      running_7d,
      running_30d,
    })
  }
})

it('A07 binds a grant to the UUID and credential and rejects a revoked recovery that arrives late', async () => {
  const { permit, commit, enroll, revoke, db } = await service()
  const a = client()
  const receipt = await enroll(a)
  await revoke(a)
  const b = { ...a, bearer: secret() }
  const grant = await permit(b)
  expect((await commit(a, grant, receipt)).status).toBe(403)
  expect((await commit({ ...b, id: crypto.randomUUID() }, grant)).status).toBe(
    403,
  )
  expect((await commit(b, grant, secret())).status).toBe(403)
  expect((await revoke(b)).status).toBe(200)
  expect((await commit(b, grant, receipt)).status).toBe(403)
  expect(
    db.$client.prepare('SELECT * FROM installations').get(),
  ).toBeUndefined()
  expect(db.$client.prepare('SELECT new_count FROM daily').raw().all()).toEqual(
    [[1]],
  )
})

it('A04 only uses the forwarded address when a trusted proxy has been configured', async () => {
  const { db, env } = await service()
  const send = (ip: string, trusted: boolean) =>
    handle(
      new Request('https://site.invalid/api/stats/v1/permits/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Real-IP': ip,
          Authorization: 'Bearer ' + secret(),
        },
        body: JSON.stringify({ id: crypto.randomUUID() }),
      }),
      db,
      { ...env, REQUEST_LIMIT: '1', TRUST_PROXY: String(trusted) },
      () => start,
    )
  expect((await send('192.0.2.1', false)).status).toBe(200)
  expect((await send('192.0.2.2', false)).status).toBe(429)
  expect((await send('invalid', true)).status).toBe(429)
  expect((await send('192.0.2.1', true)).status).toBe(200)
  expect((await send('192.0.2.1', true)).status).toBe(429)
  expect((await send('192.0.2.2', true)).status).toBe(200)
  const buckets = db.$client.prepare('SELECT bucket FROM limits').pluck().all()
  expect(buckets).toHaveLength(3)
  for (const hash of buckets) expect(hash).toMatch(/^[0-9a-f]{64}$/)
})

it('A03 fails closed on incomplete configuration or a reused secret', async () => {
  const { db, env } = await service()
  for (const override of [
    { DAILY_LIMIT: '0' },
    { REQUEST_LIMIT: '' },
    { IMPORT_TOKEN: env.SIGNING_KEY },
    { TRUST_PROXY: '1' },
  ]) {
    const result = await handle(
      new Request('https://site.invalid/api/stats/v1/permits/', {
        method: 'POST',
      }),
      db,
      { ...env, ...override },
      () => start,
    )
    expect(result.status).toBe(503)
    expect(result.headers.get('cache-control')).toBe('no-store')
  }
  expect(db.$client.prepare('SELECT * FROM limits').get()).toBeUndefined()
})
