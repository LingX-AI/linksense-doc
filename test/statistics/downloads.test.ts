import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import {
  downloadPlatform,
  importDownloads,
} from '../../src/lib/statistics/downloads'
import { testDatabase } from './db'

const root = '/manager/' + 'a'.repeat(64)
const metadata = {
  host: 'linksense.org',
  method: 'GET',
  status: 200,
  ranged: false,
  probe: false,
  test: false,
  pathname: root + '/linksense-manager-linux-amd64.tar.gz',
}

describe('A06 distribution filter', () => {
  it.each(['linux-amd64', 'linux-arm64', 'darwin-amd64', 'darwin-arm64'])(
    'counts completed %s downloads with or without known size',
    (platform) => {
      const request = {
        ...metadata,
        pathname: root + '/linksense-manager-' + platform + '.tar.gz',
      }
      expect(downloadPlatform(request)).toBe(platform)
      expect(
        downloadPlatform({ ...request, archiveBytes: 100, bytesSent: 100 }),
      ).toBe(platform)
    },
  )

  it('ignores failed, partial, non-archive and non-production requests', () => {
    for (const change of [
      { host: 'mirror.example' },
      { method: 'HEAD' },
      { ranged: true },
      { status: 206 },
      { status: 304 },
      { status: 503 },
      { test: true },
      { probe: true },
      { bytesSent: 0 },
      { archiveBytes: 100, bytesSent: 99 },
      { pathname: '/manager/install.sh' },
      { pathname: root + '/SHA256SUMS' },
      { pathname: metadata.pathname.replace('amd64', 'x86') },
      { pathname: metadata.pathname.replace(root, '/manager/latest') },
      { unexpected: 'field' },
    ]) {
      expect(downloadPlatform({ ...metadata, ...change })).toBeNull()
    }
  })
})

const counts = {
  'linux-amd64': 4,
  'linux-arm64': 3,
  'darwin-amd64': 2,
  'darwin-arm64': 1,
}
const day = '2028-02-29'
const now = Date.UTC(2028, 2, 2) / 1000

describe('A06 trusted daily counts', () => {
  it('replaces four rows atomically on reimport and distinguishes a gap from observed zero', async () => {
    const db = testDatabase()
    await importDownloads(db, { day, counts }, now)
    await importDownloads(db, { day, counts }, now)
    await importDownloads(
      db,
      { day, counts: { ...counts, 'linux-amd64': 5 } },
      now,
    )
    const platforms = db.$client
      .prepare<[], { platform: string; requests: number }>(
        'SELECT platform, requests FROM downloads',
      )
      .all()
    expect(
      Object.fromEntries(platforms.map((row) => [row.platform, row.requests])),
    ).toEqual({ ...counts, 'linux-amd64': 5 })
    const zeros = Object.fromEntries(Object.keys(counts).map((key) => [key, 0]))
    await importDownloads(db, { day: '2028-03-02', counts: zeros }, now)
    const rows = db.$client
      .prepare(
        'SELECT day, COUNT(*) AS platforms, SUM(requests) AS total FROM downloads GROUP BY day ORDER BY day',
      )
      .all()
    expect(rows).toEqual([
      { day, platforms: 4, total: 11 },
      { day: '2028-03-02', platforms: 4, total: 0 },
    ])
  })

  it('rejects invalid dates, untrusted fields, missing platforms and unsafe counts before writing', async () => {
    const db = testDatabase()
    for (const invalid of [
      { day: '2025-12-31' },
      { day: '2028-03-03' },
      { day: '2027-02-29' },
      { day: '2028-3-1' },
      { entries: [metadata] },
      { counts: { 'linux-arm64': 1 } },
      { counts: { ...counts, other: 1 } },
      ...[-1, 1.5, '1', null, Number.MAX_SAFE_INTEGER, 2 ** 53].map(
        (value) => ({ counts: { ...counts, 'linux-arm64': value } }),
      ),
    ]) {
      await expect(
        importDownloads(db, { day, counts, ...invalid }, now),
      ).rejects.toThrow(z.ZodError)
    }
    expect(
      db.$client.prepare('SELECT COUNT(*) AS n FROM downloads').pluck().get(),
    ).toBe(0)
    await importDownloads(db, { day: '2026-01-01', counts }, now)
    expect(
      db.$client.prepare('SELECT COUNT(*) AS n FROM downloads').pluck().get(),
    ).toBe(4)
  })

  it('keeps the whole prior day if a platform update fails', async () => {
    const db = testDatabase()
    await importDownloads(db, { day, counts }, now)
    db.$client
      .prepare(
        `CREATE TRIGGER reject_last BEFORE UPDATE ON downloads
      WHEN NEW.platform = 'darwin-arm64' BEGIN SELECT RAISE(ABORT, 'blocked'); END`,
      )
      .run()
    const correction = { ...counts, 'linux-arm64': 5, 'darwin-arm64': 6 }
    await expect(
      importDownloads(db, { day, counts: correction }, now),
    ).rejects.toThrow()
    expect(
      db.$client
        .prepare('SELECT SUM(requests) AS n FROM downloads')
        .pluck()
        .get(),
    ).toBe(10)
  })
})
