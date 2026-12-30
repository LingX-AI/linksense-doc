import { queryOptions } from '@tanstack/react-query'
import { loadSnapshot } from './data'
import type { Snapshot } from './data'

const key = ['public-snapshot'] as const
export const snapshotQuery = queryOptions({
  queryKey: key,
  queryFn: async ({ signal, client }) => {
    const next = await loadSnapshot(
      AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    )
    const previous = client.getQueryData<Snapshot | null>(key)
    // Returning null or an older snapshot would discard a more recent, complete view.
    if (previous && (!next || next.as_of < previous.as_of)) {
      throw new Error('Snapshot unavailable')
    }
    return next
  },
  retry: false,
  refetchInterval: (query) =>
    query.state.status === 'error' || query.state.data?.status === 'stale'
      ? 60_000
      : 900_000,
  staleTime: 60_000,
})
