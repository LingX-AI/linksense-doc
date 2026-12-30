import { publish, report } from '../../lib/statistics/reports'
import { testDatabase } from '../../../test/statistics/db'
import { QueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { afterEach, expect, it, vi } from 'vitest'
import type { z } from 'zod'
import { DAY, utcDay } from '../../lib/statistics/time'
import { loadSnapshot } from './data'
import { snapshotQuery } from './query'

const load = () => loadSnapshot(new AbortController().signal)
const now = dayjs('2026-12-10T12:00:00Z').unix()
const day = utcDay(now)
const as_of = dayjs.unix(now).toISOString()
const unavailable = () =>
  Response.json({ status: 'unavailable', as_of: null }, { status: 503 })
const batch = { status: 'ok', as_of }
const running = { running_7d: 9, running_30d: 12 }
const row = { day, total: 12, new_count: 12, sampled_at: as_of, ...running }
const responses = {
  '/api/stats/v1/summary/': {
    ...batch,
    since: day,
    total: 12,
    today: 12,
    ...running,
  },
  '/api/stats/v1/trends/?range=all': { ...batch, days: [row] },
  '/api/stats/v1/distributions/': {
    ...batch,
    edition: { core: 7, full: 5 },
    arch: null,
    os: { unknown: 12 },
    version: { 'v1.2.3': 7, other: 5 },
  },
  '/api/stats/v1/downloads/?range=all': {
    ...batch,
    source: 'linksense.org/manager/',
    since: utcDay(now - DAY),
    through: utcDay(now - DAY),
    updated_at: as_of,
    days: [
      { day: utcDay(now - DAY), requests: 0 },
      { day, requests: null },
    ],
  },
}

afterEach(() => {
  vi.unstubAllGlobals()
})

type Change = Partial<
  Record<keyof typeof responses, Record<string, z.core.util.JSONType>>
>

function respond(changes: Change = {}) {
  const get = vi.fn((path: keyof typeof responses) =>
    Response.json({ ...responses[path], ...changes[path] }),
  )
  vi.stubGlobal('fetch', get)
  return get
}

it('D01 requests the full four-part snapshot together without credentials and preserves missing versus zero', async () => {
  const get = respond()
  const controller = new AbortController()
  const pending = loadSnapshot(controller.signal)
  expect(get).toHaveBeenCalledTimes(4)
  for (const path of Object.keys(responses)) {
    expect(get).toHaveBeenCalledWith(path, {
      signal: controller.signal,
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      cache: 'no-store',
    })
  }
  expect(await pending).toEqual({
    ...responses['/api/stats/v1/summary/'],
    trends: [row],
    distributions: {
      edition: { core: 7, full: 5 },
      arch: null,
      os: { unknown: 12 },
      version: { 'v1.2.3': 7, other: 5 },
    },
    downloads: {
      source: 'linksense.org/manager/',
      since: utcDay(now - DAY),
      through: utcDay(now - DAY),
      updated_at: as_of,
      days: [
        { day: utcDay(now - DAY), requests: 0 },
        { day, requests: null },
      ],
    },
  })
})

it('D02 rejects unsafe cohorts, private fields, incomplete distributions and unrecognized labels', async () => {
  const cases: Array<Record<string, z.core.util.JSONType>> = [
    { edition: { core: 10, full: 2 } },
    { edition: { core: 10 } },
    { os: { windows: 12 } },
    { id: crypto.randomUUID() },
    { version: { 'v1.2.3': 8, other: 4 } },
  ]
  for (const invalid of cases) {
    respond({ '/api/stats/v1/distributions/': invalid })
    await expect(load()).rejects.toThrow('Statistics unavailable')
  }
})

it('D03 accepts API responses before and after first publication and keeps missing running samples', async () => {
  const db = testDatabase()
  vi.stubGlobal('fetch', (path: string) =>
    report(db, new Request('https://test.invalid' + path), now),
  )
  expect(await load()).toBeNull()
  await publish(db, now - 2 * DAY)
  expect(await load()).toMatchObject({
    total: 0,
    status: 'stale',
    downloads: { since: null, days: [] },
  })
  await publish(db, now)
  expect(await load()).toMatchObject({
    today: 0,
    status: 'ok',
    as_of,
    trends: [
      { running_7d: 0 },
      { sampled_at: null, running_7d: null, running_30d: null },
      { running_7d: 0 },
    ],
    distributions: { edition: null, os: null, arch: null, version: null },
  })
})

it('D03 never combines different revisions, a partial outage, malformed history or conflicting counts', async () => {
  respond().mockImplementationOnce(unavailable)
  await expect(load()).rejects.toThrow('Statistics unavailable')
  const cases: Array<Change> = [
    {
      '/api/stats/v1/distributions/': {
        as_of: dayjs.unix(now - 900).toISOString(),
      },
    },
    { '/api/stats/v1/summary/': { as_of: day + 'T12:00:00+02:00' } },
    { '/api/stats/v1/trends/?range=all': { days: [] } },
    {
      '/api/stats/v1/trends/?range=all': {
        days: [{ ...row, sampled_at: null }],
      },
    },
    {
      '/api/stats/v1/trends/?range=all': {
        days: [{ ...row, running_30d: 13 }],
      },
    },
    { '/api/stats/v1/summary/': { today: 13 } },
    { '/api/stats/v1/downloads/?range=all': { since: utcDay(now - 3 * DAY) } },
    { '/api/stats/v1/downloads/?range=all': { through: day } },
  ]
  for (const changes of cases) {
    respond(changes)
    await expect(load()).rejects.toThrow('Statistics unavailable')
  }
  respond({ '/api/stats/v1/downloads/?range=all': { status: 'stale' } })
  expect(await load()).toMatchObject({ status: 'stale' })
  respond()
  expect(await load()).toMatchObject({ status: 'ok' })
})

it('D03 fails safely on redirects, malformed bodies, unrecognized 503s and network errors', async () => {
  for (const response of [
    () => Response.redirect('https://invalid.test'),
    () => new Response('invalid'),
    () => Response.json({ status: 'unavailable' }, { status: 503 }),
    () => {
      throw new Error('internal detail')
    },
  ]) {
    vi.stubGlobal('fetch', response)
    await expect(load()).rejects.toThrow('Statistics unavailable')
  }
})

it('D03 cancels the entire batch on abort, including a late success and an already-aborted signal', async () => {
  const get = respond()
  const controller = new AbortController()
  const pending = loadSnapshot(controller.signal)
  controller.abort()
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  await expect(loadSnapshot(controller.signal)).rejects.toMatchObject({
    name: 'AbortError',
  })
  expect(get).toHaveBeenCalledTimes(4)
})

it('D03 keeps the last complete view during mixed, empty, or older responses and recovers on refresh', async () => {
  const client = new QueryClient()
  const refresh = () => client.fetchQuery({ ...snapshotQuery, staleTime: 0 })
  respond()
  const good = await refresh()
  respond({
    '/api/stats/v1/distributions/': {
      as_of: dayjs.unix(now - 900).toISOString(),
    },
  })
  await expect(refresh()).rejects.toThrow()
  expect(client.getQueryData(snapshotQuery.queryKey)).toEqual(good)
  vi.stubGlobal('fetch', unavailable)
  await expect(refresh()).rejects.toThrow()
  expect(client.getQueryData(snapshotQuery.queryKey)).toEqual(good)
  const older = dayjs.unix(now - 900).toISOString()
  respond({
    '/api/stats/v1/summary/': { as_of: older, status: 'stale' },
    '/api/stats/v1/distributions/': { as_of: older },
    '/api/stats/v1/trends/?range=all': {
      as_of: older,
      days: [{ ...row, sampled_at: older }],
    },
    '/api/stats/v1/downloads/?range=all': { as_of: older, updated_at: older },
  })
  await expect(refresh()).rejects.toThrow('Snapshot unavailable')
  expect(client.getQueryState(snapshotQuery.queryKey)?.status).toBe('error')
  expect(client.getQueryData(snapshotQuery.queryKey)).toEqual(good)
  respond()
  expect(await refresh()).toEqual(good)
  expect(client.getQueryState(snapshotQuery.queryKey)?.status).toBe('success')
  client.clear()
})
