import { z } from 'zod'

export const statsOrigin = 'https://stats.linksense.org/'

const count = z.int().nonnegative()
const day = z.strictObject({
  day: z.iso.date(),
  total: count,
  new_count: count,
  sampled_at: z.iso.datetime().nullable(),
  running_7d: count.nullable(),
  running_30d: count.nullable(),
})
const snapshot = z
  .strictObject({
    as_of: z.iso.datetime(),
    status: z.enum(['ok', 'stale']),
    days: z.array(day).min(1).max(30),
  })
  .refine(({ as_of, days }) => {
    if (days.at(-1)?.sampled_at !== as_of) return false
    return days.every((row, index) => {
      const prior = days[index - 1]
      if (
        prior &&
        (Date.parse(row.day) - Date.parse(prior.day) !== 86_400_000 ||
          prior.total + row.new_count !== row.total)
      )
        return false
      if (row.new_count > row.total) return false
      if (row.sampled_at === null)
        return row.running_7d === null && row.running_30d === null
      return (
        row.day === row.sampled_at.slice(0, 10) &&
        row.running_7d !== null &&
        row.running_30d !== null &&
        row.running_7d <= row.running_30d &&
        row.running_30d <= row.total
      )
    })
  })
const unavailable = z.strictObject({
  status: z.literal('unavailable'),
  as_of: z.null(),
})

export type StatsSnapshot = z.infer<typeof snapshot>
type View = StatsSnapshot | 'loading' | 'unavailable' | 'empty'

// Both counters come from the final day, so a refresh cannot mix snapshot times.
export async function readStats(
  signal: AbortSignal,
  previous: View,
): Promise<View> {
  const last = typeof previous === 'object' ? previous : null
  try {
    const response = await fetch(statsOrigin + 'api/v1/trends?range=30d', {
      signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      cache: 'no-store',
    })
    if (
      !last &&
      response.status === 503 &&
      unavailable.safeParse(await response.json()).success
    ) {
      return 'empty'
    }
    if (response.status === 200) {
      const data = snapshot.parse(await response.json())
      if (!last || data.as_of >= last.as_of) return data
    }
  } catch {
    // Use the same fallback for an outage, a timeout or an invalid public response.
  }
  return last ? { ...last, status: 'stale' } : 'unavailable'
}

export function createStatsFeed() {
  let current: View = 'loading'
  return {
    snapshot: () => current,
    subscribe(notify: () => void) {
      const controller = new AbortController()
      let timer: ReturnType<typeof setTimeout>
      async function refresh() {
        const next = await readStats(controller.signal, current)
        if (controller.signal.aborted) return
        current = next
        notify()
        const fresh = typeof next === 'object' && next.status === 'ok'
        timer = setTimeout(refresh, fresh ? 900_000 : 60_000)
      }
      void refresh()
      return () => {
        controller.abort()
        clearTimeout(timer)
      }
    },
  }
}
