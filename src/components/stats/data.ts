import { endpoints } from '../../lib/statistics/paths'
import dayjs from 'dayjs'
import { z } from 'zod'
import {
  completeDistributions,
  count,
  downloadSource,
  history,
  snapshot,
} from '../../lib/statistics/public'
import { DAY } from '../../lib/statistics/time'

const unavailable = z.strictObject({
  status: z.literal('unavailable'),
  as_of: z.null(),
})
const batch = z.strictObject({
  as_of: z.iso.datetime(),
  status: z.enum(['ok', 'stale']),
})
const summary = batch.extend({
  since: z.iso.date(),
  total: count,
  today: count,
  running_7d: count,
  running_30d: count,
})
const trends = batch.extend({ days: history })
const breakdown = batch.extend(snapshot.shape.distributions.shape)
const downloads = batch.extend({
  source: z.literal(downloadSource),
  since: z.iso.date().nullable(),
  through: z.iso.date().nullable(),
  updated_at: snapshot.shape.updated_at,
  days: snapshot.shape.downloads,
})

export type Snapshot = z.infer<typeof summary> & {
  trends: z.infer<typeof history>
  distributions: z.infer<typeof snapshot.shape.distributions>
  downloads: Omit<z.infer<typeof downloads>, 'as_of' | 'status'>
}

// The API sends null samples for gaps. Missing whole dates would join unrelated points.
function continuous(
  rows: ReadonlyArray<{ day: string }>,
  since: string,
  end: string,
): boolean {
  const duration =
    dayjs(end + 'T00:00:00Z').unix() - dayjs(since + 'T00:00:00Z').unix()
  return (
    rows[0]?.day === since &&
    rows.at(-1)?.day === end &&
    duration === (rows.length - 1) * DAY &&
    rows.every(({ day }, i) => day > (rows[i - 1]?.day ?? ''))
  )
}

function consistent(view: Snapshot): boolean {
  const { trends, as_of, distributions, downloads } = view
  const day = as_of.slice(0, 10)
  const last = trends.at(-1)
  if (
    last?.sampled_at !== as_of ||
    last.total !== view.total ||
    last.new_count !== view.today ||
    last.running_7d !== view.running_7d ||
    last.running_30d !== view.running_30d ||
    !continuous(trends, view.since, day) ||
    !completeDistributions(distributions, view.running_30d)
  ) {
    return false
  }
  const { days, since, through, updated_at } = downloads
  if (!days.length) {
    return since === null && through === null && updated_at === null
  }
  return (
    since !== null &&
    updated_at !== null &&
    continuous(days, since, day) &&
    days[0]?.requests !== null &&
    days.findLast((row) => row.requests !== null)?.day === through
  )
}

export async function loadSnapshot(
  signal: AbortSignal,
): Promise<Snapshot | null> {
  const options = {
    signal,
    cache: 'no-store',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
  } as const
  async function get<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
    const response = await fetch(path, options)
    if (
      response.status === 503 &&
      unavailable.safeParse(await response.json()).success
    ) {
      return null
    }
    if (response.status !== 200) {
      throw new Error('Unexpected status')
    }
    return schema.parse(await response.json())
  }
  try {
    signal.throwIfAborted()
    const [stats, records, groups, files] = await Promise.all([
      get(endpoints.summary, summary),
      get(endpoints.trends + '?range=all', trends),
      get(endpoints.distributions, breakdown),
      get(endpoints.downloads + '?range=all', downloads),
    ])
    signal.throwIfAborted()
    if (!stats && !records && !groups && !files) {
      return null
    }
    if (
      !stats ||
      !records ||
      !groups ||
      !files ||
      stats.as_of !== records.as_of ||
      stats.as_of !== groups.as_of ||
      stats.as_of !== files.as_of
    ) {
      throw new Error('Mixed snapshots')
    }
    const { edition, version, arch, os } = groups
    const { source, since, through, updated_at, days } = files
    const view: Snapshot = {
      ...stats,
      status: [stats, records, groups, files].some(
        (row) => row.status === 'stale',
      )
        ? 'stale'
        : 'ok',
      trends: records.days,
      distributions: { edition, version, arch, os },
      downloads: { source, since, through, updated_at, days },
    }
    if (!consistent(view)) {
      throw new Error('Inconsistent snapshot')
    }
    return view
  } catch {
    signal.throwIfAborted()
    throw new Error('Statistics unavailable')
  }
}
