import { sql } from 'drizzle-orm'
import type { StatisticsDatabase } from './database'
import { z } from 'zod'
import { downloadPlatforms, downloads } from './schema'
import { utcDay } from './time'

const platform = z.enum(downloadPlatforms)
const requestMetadata = z.strictObject({
  host: z.literal('linksense.org'),
  pathname: z.string().max(128),
  method: z.literal('GET'),
  status: z.literal(200),
  ranged: z.literal(false),
  probe: z.literal(false),
  test: z.literal(false),
  bytesSent: z.int().positive().optional(),
  archiveBytes: z.int().positive().optional(),
})

// Run at the distribution layer. Only daily totals cross the website boundary.
export function downloadPlatform(
  input: unknown,
): z.infer<typeof platform> | null {
  const parsed = requestMetadata.safeParse(input)
  if (!parsed.success) {
    return null
  }
  const { pathname, bytesSent, archiveBytes } = parsed.data
  if (
    bytesSent !== undefined &&
    archiveBytes !== undefined &&
    bytesSent !== archiveBytes
  ) {
    return null
  }
  const match =
    /^\/manager\/[0-9a-f]{64}\/linksense-manager-([a-z0-9-]+)\.tar\.gz$/.exec(
      pathname,
    )
  return platform.safeParse(match?.[1]).data ?? null
}

const dailyCounts = z
  .record(platform, z.int().nonnegative())
  .refine((counts) =>
    Number.isSafeInteger(
      Object.values(counts).reduce((sum, value) => sum + value, 0),
    ),
  )

export async function importDownloads(
  db: StatisticsDatabase,
  body: unknown,
  now: number,
): Promise<void> {
  const { day, counts } = z
    .strictObject({
      day: z.iso
        .date()
        .refine((value) => value >= '2026-01-01' && value <= utcDay(now)),
      counts: dailyCounts,
    })
    .parse(body)

  const rows = downloadPlatforms.map((platform) => ({
    day,
    platform,
    requests: counts[platform],
    updatedAt: now,
  }))
  await db
    .insert(downloads)
    .values(rows)
    .onConflictDoUpdate({
      target: [downloads.day, downloads.platform],
      set: { requests: sql`excluded.requests`, updatedAt: now },
    })
}
