import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it, vi } from 'vitest'
import { temporaryFile, testDatabase } from './db'
import type { StatisticsDatabase } from '../../src/lib/statistics/database'

it('D03 keeps the website available while storage is offline and publishes on the next quarter-hour tick', async () => {
  vi.useFakeTimers()
  const secret = () => randomBytes(32).toString('hex')
  const dir = temporaryFile()
  const file = join(dir, 'meter.sqlite')
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const state: { db?: StatisticsDatabase } = {}
  vi.stubGlobal('linkSenseStatistics', state)
  try {
    vi.stubEnv('STATS_SIGNING_KEY', secret())
    vi.stubEnv('STATS_IMPORT_TOKEN', secret())
    vi.stubEnv('STATS_REQUEST_LIMIT', '100')
    vi.stubEnv('STATS_DAILY_LIMIT', '100')
    const { startStatistics, statisticsRequest } =
      await import('../../src/lib/statistics/runtime')
    for (const exposed of ['public', '.next/static']) {
      vi.stubEnv(
        'STATS_DATABASE_PATH',
        join(process.cwd(), exposed, 'missing', 'meter.sqlite'),
      )
      await startStatistics()
      expect(log.mock.calls).toEqual([['Invalid statistics configuration']])
      expect(vi.getTimerCount()).toBe(0)
      expect(state.db).toBeUndefined()
      log.mockClear()
    }
    vi.stubEnv('STATS_DATABASE_PATH', file)
    const read = () =>
      statisticsRequest(
        new Request('https://test.invalid/api/stats/v1/summary/'),
      )
    await startStatistics()
    await startStatistics()
    expect(log.mock.calls).toEqual([['Statistics refresh failed']])
    expect((await read()).status).toBe(503)
    mkdirSync(dir)
    await vi.advanceTimersByTimeAsync(900_000)
    const result = await read()
    expect(result.status).toBe(200)
    expect(await result.json()).toMatchObject({ total: 0, status: 'ok' })
    expect(vi.getTimerCount()).toBe(1)
    const db = testDatabase(file)
    const before = db.$client
      .prepare('SELECT as_of FROM snapshot')
      .pluck()
      .get()
    await vi.advanceTimersByTimeAsync(900_000)
    expect(db.$client.prepare('SELECT as_of FROM snapshot').pluck().get()).toBe(
      Number(before) + 900,
    )
  } finally {
    state.db?.$client.close()
    vi.unstubAllGlobals()
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  }
})
