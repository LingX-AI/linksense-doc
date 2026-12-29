import assert from 'node:assert/strict'
import test from 'node:test'
import { siteHome, siteShared } from '@/content/site'
import {
  createStatsFeed,
  readStats,
  type StatsSnapshot,
} from './community-stats'

const as_of = '2026-12-25T12:15:00.000Z'
const latest = {
  day: '2026-12-25',
  total: 42,
  new_count: 2,
  running_7d: 20,
  running_30d: 35,
  sampled_at: as_of,
}
const prior = {
  day: '2026-12-24',
  total: 40,
  new_count: 1,
  running_7d: null,
  running_30d: null,
  sampled_at: null,
}
const good: StatsSnapshot = { as_of, status: 'ok', days: [prior, latest] }
const absent = () =>
  Response.json({ as_of: null, status: 'unavailable' }, { status: 503 })
const signal = new AbortController().signal

test('D05 fetches one anonymous snapshot on subscription and cancels on unmount', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json(good),
  )
  const feed = createStatsFeed()
  assert.equal(feed.snapshot(), 'loading')
  assert.equal(request.mock.callCount(), 0)
  const { promise, resolve } = Promise.withResolvers<void>()
  const stop = feed.subscribe(resolve)
  await promise
  stop()
  assert.equal(request.mock.callCount(), 1)
  const [url, options] = request.mock.calls[0].arguments
  assert.equal(url, 'https://stats.linksense.org/api/v1/trends?range=30d')
  assert.ok(options?.signal)
  assert.deepEqual(options, {
    signal: options.signal,
    redirect: 'error',
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
  })
  assert.equal(options.signal.aborted, true)
  assert.deepEqual(feed.snapshot(), good)
})

test('D05 distinguishes the first valid zero, empty snapshot, and offline states', async (t) => {
  const zero = {
    ...good,
    days: [
      { ...latest, total: 0, new_count: 0, running_7d: 0, running_30d: 0 },
    ],
  }
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json(zero),
  )
  assert.deepEqual(await readStats(signal, 'loading'), zero)
  request.mock.mockImplementation(async () => absent())
  assert.equal(await readStats(signal, 'loading'), 'empty')
  request.mock.mockImplementation(async () =>
    Response.json({}, { status: 503 }),
  )
  assert.equal(await readStats(signal, 'loading'), 'unavailable')
  request.mock.mockImplementation(async () => {
    throw new Error('Offline')
  })
  assert.equal(await readStats(signal, 'loading'), 'unavailable')
})

test('D05 rejects private fields, impossible counters, incomplete days and untrusted dates', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json(good),
  )
  for (const data of [
    { ...good, id: 'unexpected' },
    { ...good, days: [] },
    { ...good, days: [{ ...latest, running_30d: 43 }] },
    { ...good, days: [{ ...latest, running_7d: 36 }] },
    { ...good, days: [{ ...latest, new_count: -1 }] },
    { ...good, days: [{ ...latest, sampled_at: null }] },
    { ...good, days: [{ ...prior, running_30d: 1 }, latest] },
    { ...good, days: [{ ...prior, day: '2026-12-23' }, latest] },
    { ...good, days: [prior, { ...latest, total: 44 }] },
    { ...good, as_of: '2026-12-25T12:30:00.000Z' },
  ]) {
    request.mock.mockImplementation(async () => Response.json(data))
    assert.equal(await readStats(signal, 'loading'), 'unavailable')
  }
})

test('D05 keeps the previous snapshot through failures and older results, then recovers', async (t) => {
  const older = '2026-12-25T12:00:00.000Z'
  const stale = { ...good, status: 'stale' } as const
  const request = t.mock.method(globalThis, 'fetch', async () => absent())
  for (const failure of [
    async () => absent(),
    async () => Response.redirect('https://redirect.invalid/'),
    async () => new Response('bad json'),
    async () =>
      Response.json({
        ...good,
        as_of: older,
        days: [{ ...latest, sampled_at: older }],
      }),
    async () => {
      throw new DOMException('Timeout', 'TimeoutError')
    },
  ]) {
    request.mock.mockImplementation(failure)
    assert.deepEqual(await readStats(signal, good), stale)
  }
  request.mock.mockImplementation(async () => Response.json(stale))
  assert.deepEqual(await readStats(signal, 'loading'), stale)
  request.mock.mockImplementation(async () => Response.json(good))
  assert.deepEqual(await readStats(signal, stale), good)
})

test('D05 both homepages include complete statistics copy and a footer link', () => {
  for (const lang of ['en', 'zh'] as const) {
    const stats = siteHome[lang].stats
    assert.deepEqual(Object.keys(stats), Object.keys(siteHome.en.stats))
    for (const label of Object.values(stats)) assert.ok(label.trim())
    const link = siteShared[lang].footer.columns
      .flatMap((column) => column.links)
      .find((link) => link.href === '/#community-stats')
    assert.equal(link?.label, stats.title)
  }
})
