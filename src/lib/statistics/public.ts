import { z } from 'zod'

export const metadata = z.strictObject({
  edition: z.enum(['core', 'full']),
  version: z
    .union([
      z.string().regex(/^v\d{1,6}\.\d{1,6}\.\d{1,6}$/),
      z.literal('unknown'),
    ])
    .transform((value) => (value === 'v0.0.0' ? 'unknown' : value)),
  arch: z.enum(['amd64', 'arm64', 'unknown']),
  os: z.enum(['linux', 'macos', 'unknown']),
})

export const count = z.int().nonnegative()
export const minimumSize = 5
export const downloadSource = 'linksense.org/manager/'
export const rangeSchema = z.enum(['30d', '90d', '1y', 'all'])
export const rangeDays = { '30d': 30, '90d': 90, '1y': 365, all: Infinity }
const minimum = z.int().min(minimumSize)
export const history = z
  .array(
    z.strictObject({
      day: z.iso.date(),
      total: count,
      new_count: count,
      sampled_at: z.iso.datetime().nullable(),
      running_7d: count.nullable(),
      running_30d: count.nullable(),
    }),
  )
  .min(1)
  .refine((rows) =>
    rows.every((row, i) => {
      if (row.total !== (rows[i - 1]?.total ?? 0) + row.new_count) {
        return false
      }
      if (row.sampled_at === null) {
        return row.running_7d === null && row.running_30d === null
      }
      return (
        row.sampled_at.slice(0, 10) === row.day &&
        row.running_7d !== null &&
        row.running_30d !== null &&
        row.running_7d <= row.running_30d &&
        row.running_30d <= row.total
      )
    }),
  )
export const snapshot = z.strictObject({
  trends: history,
  distributions: z.strictObject({
    edition: z.partialRecord(metadata.shape.edition, minimum).nullable(),
    arch: z.partialRecord(metadata.shape.arch, minimum).nullable(),
    os: z.partialRecord(metadata.shape.os, minimum).nullable(),
    version: z
      .record(metadata.shape.version.or(z.literal('other')), minimum)
      .nullable(),
  }),
  downloads: z.array(
    z.strictObject({ day: z.iso.date(), requests: count.nullable() }),
  ),
  updated_at: z.iso.datetime().nullable(),
})

export function completeDistributions(
  groupsByDimension: z.infer<typeof snapshot.shape.distributions>,
  running: number,
): boolean {
  // A damaged partial distribution could expose a small cohort by subtraction.
  return Object.values(groupsByDimension).every(
    (groups) =>
      groups === null ||
      Object.values(groups).reduce((sum, n) => sum + n, 0) === running,
  )
}
