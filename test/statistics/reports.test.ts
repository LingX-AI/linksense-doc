import dayjs from 'dayjs'
import type { StatisticsDatabase } from '../../src/lib/statistics/database'
import { expect, it, vi } from 'vitest'
import { publish, report } from '../../src/lib/statistics/reports'
import { downloadPlatforms } from '../../src/lib/statistics/schema'
import { DAY, utcDay } from '../../src/lib/statistics/time'
import { testDatabase, temporaryFile } from './db'

const now = dayjs('2026-05-02T12:00:00Z').unix()
const today = utcDay(now)
const get = (db: StatisticsDatabase, path: string, time = now) =>
  report(db, new Request('https://worker.invalid' + path), time)

async function seed(
  db: StatisticsDatabase,
  seen: Array<number>,
): Promise<void> {
  const first = Math.min(...seen)
  db.transaction(() =>
    [
      db.$client
        .prepare('INSERT INTO daily(day,new_count) VALUES (?,?)')
        .bind(utcDay(first), seen.length),
      ...seen.map((time, i) =>
        db.$client
          .prepare(
            `INSERT INTO installations
      (id,edition,version,arch,os,first_seen,last_seen,credential,permit)
      VALUES (?,?,?,'amd64',?,?,?,?,?)`,
          )
          .bind(
            crypto.randomUUID(),
            i < 10 ? 'core' : 'full',
            i < 7 ? 'v0.3.16' : 'v1.0.' + i,
            i === 0 ? 'unknown' : 'linux',
            first,
            time,
            crypto.randomUUID(),
            crypto.randomUUID(),
          ),
      ),
    ].forEach((statement) => statement.run()),
  )
}

it('A02 publishes once per instant, retains the last sample and finalizes late UTC registrations', async () => {
  const db = testDatabase()
  const midnight = dayjs(today + 'T00:00:00Z').unix()
  await publish(db, midnight - 900)
  await seed(db, [midnight - 60])
  await Promise.all([publish(db, midnight), publish(db, midnight)])
  db.$client.prepare('UPDATE installations SET last_seen=?').bind(now).run()
  await publish(db, midnight)
  await publish(db, midnight - 300)
  expect(
    await (await get(db, '/api/stats/v1/summary/', midnight)).json(),
  ).toMatchObject({
    total: 1,
    today: 0,
    running_30d: 1,
  })
  expect(
    await (await get(db, '/api/stats/v1/trends/', midnight)).json(),
  ).toMatchObject({
    days: [
      { day: utcDay(midnight - 1), new_count: 1, total: 1, running_30d: 0 },
      { day: today, new_count: 0, total: 1, running_30d: 1 },
    ],
  })
  expect(
    db.$client
      .prepare('SELECT sampled_at FROM samples ORDER BY day')
      .raw()
      .all(),
  ).toEqual([[midnight - 900], [midnight]])
})

it('A02 serializes publishers and keeps the previous day’s last sample across connections', async () => {
  const file = temporaryFile()
  const db = testDatabase(file)
  const second = testDatabase(file)
  second.$client.pragma('busy_timeout = 1')
  await seed(db, [now - DAY])
  await publish(db, now - DAY)
  db.$client.exec('BEGIN IMMEDIATE')
  try {
    await expect(publish(second, now)).rejects.toThrow(/locked/)
  } finally {
    db.$client.exec('ROLLBACK')
  }
  await publish(second, now)
  await publish(db, now - DAY)
  expect(await (await get(db, '/api/stats/v1/trends/')).json()).toMatchObject({
    days: [
      {
        day: utcDay(now - DAY),
        running_7d: 1,
        sampled_at: dayjs.unix(now - DAY).toISOString(),
      },
      { day: today, running_7d: 1, sampled_at: dayjs.unix(now).toISOString() },
    ],
  })
})

it('D01 serves matching UTC counters, history, distributions, downloads and badges from one snapshot', async () => {
  const db = testDatabase()
  await seed(db, [
    now - 30 * DAY,
    now - 30 * DAY + 1,
    now - 7 * DAY,
    now - 7 * DAY + 1,
    now,
  ])
  const imported = () =>
    db.$client.prepare(
      'INSERT INTO downloads (day, platform, requests, updated_at) VALUES (?,?,?,?)',
    )
  db.transaction(() =>
    [
      ...downloadPlatforms.map((platform, i) =>
        imported().bind(
          utcDay(now - 2 * DAY),
          platform,
          [11, 20, 0, 0][i],
          now - 500,
        ),
      ),
      imported().bind(utcDay(now - DAY), 'linux-amd64', 5, now - 200),
      ...downloadPlatforms.map((platform) =>
        imported().bind(today, platform, 0, now),
      ),
    ].forEach((statement) => statement.run()),
  )
  await publish(db, now)
  const meta = { status: 'ok', as_of: dayjs.unix(now).toISOString() }
  expect(await (await get(db, '/api/stats/v1/summary/')).json()).toEqual({
    ...meta,
    since: utcDay(now - 30 * DAY),
    total: 5,
    today: 0,
    running_7d: 2,
    running_30d: 4,
  })
  expect(await (await get(db, '/api/stats/v1/distributions/')).json()).toEqual({
    ...meta,
    edition: null,
    arch: null,
    os: null,
    version: null,
  })
  expect(await (await get(db, '/api/stats/v1/downloads/')).json()).toEqual({
    ...meta,
    source: 'linksense.org/manager/',
    since: utcDay(now - 2 * DAY),
    through: today,
    updated_at: meta.as_of,
    days: [
      { day: utcDay(now - 2 * DAY), requests: 31 },
      { day: utcDay(now - DAY), requests: null },
      { day: today, requests: 0 },
    ],
  })
  const trends = await (await get(db, '/api/stats/v1/trends/?range=all')).json()
  expect(trends).toMatchObject({
    ...meta,
    days: expect.arrayContaining([
      {
        day: utcDay(now - DAY),
        new_count: 0,
        total: 5,
        sampled_at: null,
        running_7d: null,
        running_30d: null,
      },
      {
        day: today,
        new_count: 0,
        total: 5,
        sampled_at: meta.as_of,
        running_7d: 2,
        running_30d: 4,
      },
    ]),
  })
  expect(trends).toHaveProperty('days.length', 31)
  expect(
    await (await get(db, '/api/stats/v1/trends/?range=30d')).json(),
  ).toHaveProperty('days.length', 30)
  for (const path of [
    '/api/stats/v1/trends/?range=1y',
    '/api/stats/v1/downloads/?range=90d',
  ]) {
    expect((await get(db, path)).status).toBe(200)
  }
  for (const path of [
    '/api/stats/v1/trends/?range=3d',
    '/api/stats/v1/summary/?range=30d',
    '/api/stats/v1/downloads/?range=1y&range=30d',
    '/api/stats/v1/distributions/?edition=core',
    '/api/stats/v1/trends/?day=2026-01-01',
    '/stats/badges/running.svg?secret=1',
  ]) {
    expect((await get(db, path)).status).toBe(400)
  }
  for (const [name, text] of [
    ['installations', 'Opt-in installs: 5'],
    ['running', 'Running · 30d: 4'],
  ]) {
    const response = await get(db, '/stats/badges/' + name + '.svg')
    expect(response.headers.get('content-type')).toMatch(/^image\/svg\+xml/)
    expect(await response.text()).toContain('aria-label="' + text + '"')
  }
})

it('D01 limits UTC history to all four supported ranges without fabricating missing samples', async () => {
  const db = testDatabase()
  await seed(db, [now - 366 * DAY])
  await publish(db, now)
  for (const [range, length] of Object.entries({
    '30d': 30,
    '90d': 90,
    '1y': 365,
    all: 367,
  })) {
    const data = await (
      await get(db, '/api/stats/v1/trends/?range=' + range)
    ).json()
    expect(data).toHaveProperty('days.length', length)
    expect(data).toHaveProperty('days.0.day', utcDay(now - (length - 1) * DAY))
    expect(data).toHaveProperty('days.0.running_30d', null)
  }
})

it('D02 suppresses fixed small cohorts, merges rare versions only if safe, and never publishes instance fields', async () => {
  const file = temporaryFile()
  const db = testDatabase(file)
  await seed(
    db,
    Array.from({ length: 12 }, () => now),
  )
  await publish(db, now)
  expect(
    await (await get(db, '/api/stats/v1/distributions/')).json(),
  ).toMatchObject({
    edition: null,
    version: { 'v0.3.16': 7, other: 5 },
    os: null,
    arch: { amd64: 12 },
  })
  const raw = db.$client.prepare('SELECT data FROM snapshot').pluck().get()
  expect(raw).not.toMatch(
    /v1\.0\.|core|full|unknown|linux|credential|permit|first_seen|last_seen|[a-f0-9]{8}-[a-f0-9]{4}-/,
  )
  db.$client
    .prepare(
      "UPDATE installations SET edition='full' WHERE version <> 'v0.3.16'",
    )
    .run()
  db.$client
    .prepare(
      "UPDATE installations SET version='v0.3.16' WHERE version='v1.0.8'",
    )
    .run()
  await publish(db, now + 900)
  expect(
    await (await get(db, '/api/stats/v1/distributions/', now + 900)).json(),
  ).toMatchObject({
    edition: { core: 7, full: 5 },
    version: null,
  })
  db.$client
    .prepare(
      `UPDATE snapshot SET data = json_set(data, '$.distributions.edition', json('{"core":10}'))`,
    )
    .run()
  expect(
    (await get(testDatabase(file), '/api/stats/v1/distributions/', now + 900))
      .status,
  ).toBe(503)
  expect(
    await (await get(db, '/api/stats/v1/distributions/', now + 900)).json(),
  ).toMatchObject({ status: 'stale', edition: { core: 7, full: 5 } })
})

it('D03 distinguishes unavailable, empty, missing download data, stale after failed publication, and recovered', async () => {
  const db = testDatabase()
  const summary = '/api/stats/v1/summary/'
  expect((await get(db, summary)).status).toBe(503)
  const badge = await get(db, '/stats/badges/installations.svg')
  expect(badge.status).toBe(503)
  expect(await badge.text()).toContain('unavailable')
  await publish(db, now)
  expect(await (await get(db, summary)).json()).toMatchObject({
    status: 'ok',
    total: 0,
  })
  expect(
    await (await get(db, '/api/stats/v1/downloads/')).json(),
  ).toMatchObject({
    since: null,
    through: null,
    updated_at: null,
    days: [],
  })
  await seed(db, [now])
  db.$client
    .prepare(
      `CREATE TRIGGER fail_snapshot BEFORE UPDATE ON snapshot
    WHEN new.as_of = old.as_of + 900 BEGIN SELECT RAISE(ABORT,'failure'); END`,
    )
    .run()
  await expect(publish(db, now + 900)).rejects.toThrow()
  expect(
    db.$client.prepare('SELECT sampled_at FROM samples').pluck().get(),
  ).toBe(now)
  expect(await (await get(db, summary, now + 901)).json()).toMatchObject({
    status: 'stale',
    total: 0,
    as_of: dayjs.unix(now).toISOString(),
  })
  expect(
    await (await get(db, '/stats/badges/running.svg', now + 901)).text(),
  ).toContain('0 · stale')
  await publish(db, now + 1800)
  expect(await (await get(db, summary, now + 1800)).json()).toMatchObject({
    status: 'ok',
    total: 1,
  })
})

it('D03 isolates staging and production in a shared cache while allowing same-origin range and badge fallback', async () => {
  const db = testDatabase()
  await seed(db, [now])
  await publish(db, now)
  const staging = new Request('https://staging.invalid/api/stats/v1/summary/')
  const production = new Request(
    'https://production.invalid/api/stats/v1/summary/',
  )
  expect((await report(db, staging, now)).status).toBe(200)
  vi.spyOn(db, 'select').mockImplementation(() => {
    throw new Error('read failure')
  })
  const failure = await report(db, production, now)
  expect(failure.status).toBe(503)
  expect(await failure.json()).toEqual({ status: 'unavailable', as_of: null })
  const trend = new Request(
    'https://staging.invalid/api/stats/v1/trends/?range=all',
  )
  expect(await (await report(db, trend, now)).json()).toMatchObject({
    status: 'stale',
    days: [{ total: 1 }],
  })
  const badge = new Request(
    'https://staging.invalid/stats/badges/installations.svg',
  )
  expect(await (await report(db, badge, now)).text()).toContain('1 · stale')
  expect((await report(testDatabase(), staging, now)).status).toBe(503)
})

it('D03 falls back to validated public data on read failure, expires it and clears it on an empty database', async () => {
  const db = testDatabase()
  const summary = '/api/stats/v1/summary/'
  expect(await (await get(db, summary)).json()).toEqual({
    status: 'unavailable',
    as_of: null,
  })
  await seed(db, [now])
  await publish(db, now)
  expect(await (await get(db, summary)).json()).toMatchObject({
    status: 'ok',
    total: 1,
  })
  vi.spyOn(db, 'select').mockImplementationOnce(() => {
    throw new Error('read failure')
  })
  expect(await (await get(db, summary)).json()).toMatchObject({
    status: 'stale',
    total: 1,
    as_of: dayjs.unix(now).toISOString(),
  })
  db.$client.prepare("UPDATE snapshot SET data='{}'").run()
  expect(
    await (await get(db, '/stats/badges/installations.svg')).text(),
  ).toContain('1 · stale')
  expect((await get(db, summary, now + 3600)).status).toBe(503)
  db.$client.exec('DELETE FROM snapshot')
  expect((await get(db, summary)).status).toBe(503)
  vi.spyOn(db, 'select').mockImplementationOnce(() => {
    throw new Error('read failure')
  })
  expect(await (await get(db, '/stats/badges/running.svg')).text()).toContain(
    'unavailable',
  )
})

it('D01 rejects restored data with more running deployments than registrations before replacing a good snapshot', async () => {
  const db = testDatabase()
  await publish(db, now)
  db.$client
    .prepare(
      `INSERT INTO installations (id,edition,version,arch,os,first_seen,last_seen,credential,permit)
    VALUES (?,'core','unknown','unknown','unknown',?,?,?,?)`,
    )
    .bind(
      crypto.randomUUID(),
      now,
      now,
      crypto.randomUUID(),
      crypto.randomUUID(),
    )
    .run()
  await expect(publish(db, now + 900)).rejects.toThrow()
  expect(
    await (await get(db, '/api/stats/v1/summary/', now + 901)).json(),
  ).toMatchObject({
    status: 'stale',
    total: 0,
    running_30d: 0,
    as_of: dayjs.unix(now).toISOString(),
  })
})

it('D03 keeps the last good snapshot when restored historical running counts are inconsistent', async () => {
  const db = testDatabase()
  await seed(db, [now - DAY])
  await publish(db, now - DAY)
  db.$client.prepare('UPDATE samples SET running_7d=2').run()
  await expect(publish(db, now)).rejects.toThrow()
  expect(await (await get(db, '/api/stats/v1/summary/')).json()).toMatchObject({
    status: 'stale',
    total: 1,
    running_7d: 1,
    as_of: dayjs.unix(now - DAY).toISOString(),
  })
})
