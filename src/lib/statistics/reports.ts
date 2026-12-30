import { endpoints } from './paths'
import { and, eq, gt, lte, sql } from 'drizzle-orm'
import type { StatisticsDatabase } from './database'
import { installations, samples, snapshot as snapshots } from './schema'
import dayjs from 'dayjs'
import { z } from 'zod'
import {
  completeDistributions,
  count,
  downloadSource,
  minimumSize,
  rangeDays,
  rangeSchema,
  snapshot,
} from './public'
import { downloadPlatforms } from './schema'
import { DAY, utcDay } from './time'

function publicGroups(
  result: unknown,
  mergeRare = false,
): Record<string, number> | null {
  const groups = z
    .array(z.object({ label: z.string(), n: count }))
    .parse(result)
  const rare = groups.reduce((sum, { n }) => sum + (n < minimumSize ? n : 0), 0)
  // For fixed categories the total can reveal a suppressed group by subtraction.
  if (!groups.length || (rare && (!mergeRare || rare < minimumSize))) {
    return null
  }
  const visible = Object.fromEntries(
    groups.filter((g) => g.n >= minimumSize).map((g) => [g.label, g.n]),
  )
  if (rare) {
    visible.other = rare
  }
  return visible
}

function iso(seconds: number): string {
  return dayjs.unix(seconds).toISOString()
}

export async function publish(
  db: StatisticsDatabase,
  now: number,
): Promise<void> {
  const day = utcDay(now)
  db.transaction(
    (tx) => {
      const lastPublished = tx
        .select({ at: snapshots.asOf })
        .from(snapshots)
        .where(eq(snapshots.id, 1))
        .get()
      if (lastPublished && lastPublished.at >= now) return

      const recent = and(
        gt(installations.lastSeen, now - 30 * DAY),
        lte(installations.lastSeen, now),
      )
      const running = tx
        .select({
          running_30d: sql<number>`COUNT(*)`,
          running_7d: sql<number>`COUNT(*) FILTER (WHERE ${installations.lastSeen} > ${now - 7 * DAY})`,
        })
        .from(installations)
        .where(recent)
        .get()
      if (!running) throw new Error('Missing active counts')
      const groups = (
        column:
          | typeof installations.edition
          | typeof installations.arch
          | typeof installations.os
          | typeof installations.version,
        merge = false,
      ) =>
        publicGroups(
          tx
            .select({ label: column, n: sql<number>`COUNT(*)` })
            .from(installations)
            .where(recent)
            .groupBy(column)
            .all(),
          merge,
        )
      const sample = {
        sampledAt: now,
        running7d: running.running_7d,
        running30d: running.running_30d,
      }
      tx.insert(samples)
        .values({ day, ...sample })
        .onConflictDoUpdate({ target: samples.day, set: sample })
        .run()
      const trends = tx.all(sql`WITH RECURSIVE dates(day) AS (
      SELECT MIN(day) FROM (SELECT MIN(day) AS day FROM daily UNION ALL SELECT MIN(day) FROM samples)
      UNION ALL SELECT date(day, '+1 day') FROM dates WHERE day < ${day}
    ) SELECT day, COALESCE(new_count, 0) AS new_count,
      SUM(COALESCE(new_count, 0)) OVER (ORDER BY day) AS total,
      running_7d, running_30d, strftime('%Y-%m-%dT%H:%M:%fZ', sampled_at, 'unixepoch') AS sampled_at
      FROM dates LEFT JOIN daily USING (day) LEFT JOIN samples USING (day) ORDER BY day`)
      const downloads = tx.all(sql`WITH RECURSIVE complete AS (
      SELECT day, SUM(requests) AS requests, MAX(updated_at) AS updated
      FROM downloads WHERE day <= ${day} AND platform IN ${downloadPlatforms}
      GROUP BY day HAVING COUNT(*) = ${downloadPlatforms.length}
    ), dates(day) AS (
      SELECT MIN(day) FROM complete
      UNION ALL SELECT date(day, '+1 day') FROM dates WHERE day < ${day}
    ) SELECT day, requests, updated FROM dates LEFT JOIN complete USING (day) WHERE day IS NOT NULL ORDER BY day`)
      const days = z
        .array(
          z.object({
            day: z.iso.date(),
            requests: count.nullable(),
            updated: count.nullable(),
          }),
        )
        .parse(downloads)
      const updated = days.reduce(
        (latest, row) => Math.max(latest, row.updated ?? 0),
        0,
      )
      const { data } = published.parse({
        as_of: now,
        data: {
          trends,
          distributions: {
            edition: groups(installations.edition),
            arch: groups(installations.arch),
            os: groups(installations.os),
            version: groups(installations.version, true),
          },
          downloads: days.map(({ day, requests }) => ({ day, requests })),
          updated_at: updated ? iso(updated) : null,
        },
      })
      const value = { asOf: now, data: JSON.stringify(data) }
      tx.insert(snapshots)
        .values({ id: 1, ...value })
        .onConflictDoUpdate({ target: snapshots.id, set: value })
        .run()
    },
    { behavior: 'immediate' },
  )
}

const headers = {
  'Cache-Control': 'no-cache',
  'Access-Control-Allow-Origin': '*',
  'X-Content-Type-Options': 'nosniff',
}

function badge(label: string, value: number | null, stale: boolean): Response {
  const text =
    value === null ? 'unavailable' : String(value) + (stale ? ' · stale' : '')
  const left = 100
  const width = left + text.length * 8 + 18
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${label}: ${text}">
    <rect width="${width}" height="20" fill="${stale || value === null ? '#666' : '#1966e2'}"/>
    <rect width="${left}" height="20" fill="#454545"/>
    <g fill="#fff" text-anchor="middle" font-family="Verdana,sans-serif" font-size="11">
      <text x="${left / 2}" y="14">${label}</text>
      <text x="${(left + width) / 2}" y="14">${text}</text>
    </g>
  </svg>`
  return new Response(svg, {
    status: value === null ? 503 : 200,
    headers: { ...headers, 'Content-Type': 'image/svg+xml; charset=utf-8' },
  })
}

const lifetime = 3600
const published = z
  .strictObject({ as_of: count, data: snapshot })
  .refine(({ as_of, data }) => {
    const last = data.trends.at(-1)
    if (
      !last ||
      last.day !== utcDay(as_of) ||
      last.sampled_at !== iso(as_of) ||
      last.running_30d === null
    ) {
      return false
    }
    return completeDistributions(data.distributions, last.running_30d)
  })
type Published = z.infer<typeof published>

// One validated public fallback per connection. SQLite remains the source of truth.
const fallback = new WeakMap<
  StatisticsDatabase,
  { origin: string; value: Published }
>()

function readSnapshot(
  db: StatisticsDatabase,
  now: number,
  origin: string,
): (Published & { stale: boolean }) | null {
  try {
    const row = db.select().from(snapshots).where(eq(snapshots.id, 1)).get()
    if (!row) {
      fallback.delete(db)
      return null
    }
    const value = published.parse({
      as_of: row.asOf,
      data: JSON.parse(row.data),
    })
    if (now - value.as_of < lifetime) fallback.set(db, { origin, value })
    else fallback.delete(db)
    return { ...value, stale: now - value.as_of > 900 }
  } catch {
    const cached = fallback.get(db)
    if (
      !cached ||
      cached.origin !== origin ||
      now - cached.value.as_of >= lifetime
    )
      return null
    return { ...cached.value, stale: true }
  }
}

export async function report(
  db: StatisticsDatabase | null,
  request: Request,
  now: number,
): Promise<Response> {
  const { origin, pathname, searchParams } = new URL(request.url)
  const ranged =
    pathname === endpoints.trends || pathname === endpoints.downloads
  const range = rangeSchema.safeParse(searchParams.get('range') ?? '30d')
  if (
    !range.success ||
    (searchParams.size &&
      (!ranged || searchParams.size !== 1 || !searchParams.has('range')))
  ) {
    return Response.json({ error: 'invalid_query' }, { status: 400, headers })
  }
  const size = rangeDays[range.data]
  const label =
    pathname === endpoints.installationsBadge
      ? 'Opt-in installs'
      : pathname === endpoints.runningBadge
        ? 'Running · 30d'
        : null
  const row = db && readSnapshot(db, now, origin)
  if (!row) {
    return label
      ? badge(label, null, false)
      : Response.json(
          { status: 'unavailable', as_of: null },
          { status: 503, headers },
        )
  }
  const {
    data: { trends, distributions, downloads, updated_at },
    stale,
  } = row
  const last = trends.at(-1)
  if (!last) {
    throw new Error('Incomplete snapshot')
  }
  const meta = { as_of: iso(row.as_of), status: stale ? 'stale' : 'ok' }
  if (label) {
    return badge(
      label,
      pathname === endpoints.installationsBadge ? last.total : last.running_30d,
      stale,
    )
  }
  switch (pathname) {
    case endpoints.summary:
      return Response.json(
        {
          ...meta,
          since: trends[0]?.day,
          total: last.total,
          today: last.new_count,
          running_7d: last.running_7d,
          running_30d: last.running_30d,
        },
        { headers },
      )
    case endpoints.trends:
      return Response.json({ ...meta, days: trends.slice(-size) }, { headers })
    case endpoints.distributions:
      return Response.json({ ...meta, ...distributions }, { headers })
    case endpoints.downloads:
      return Response.json(
        {
          ...meta,
          source: downloadSource,
          since: downloads[0]?.day ?? null,
          through: downloads.findLast((d) => d.requests !== null)?.day ?? null,
          updated_at,
          days: downloads.slice(-size),
        },
        { headers },
      )
    default:
      return new Response(null, { status: 404 })
  }
}
