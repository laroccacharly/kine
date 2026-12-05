import { useQuery } from '@tanstack/react-query'

import type { BackendHealth } from './types'

// The Worker holds each /api/health request while the backend boots, so asking again right away is cheap.
const RETRY_DELAY_MS = 1000
const SERVICE_UNAVAILABLE = 503

async function fetchBackendHealth(signal: AbortSignal): Promise<BackendHealth> {
  const response = await fetch('/api/health', { signal })
  if (response.status === SERVICE_UNAVAILABLE) {
    return { status: 'starting' }
  }
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`)
  }
  return (await response.json()) as BackendHealth
}

/** Whether the backend is up; asks until it is, then stops. */
export function useBackendHealth() {
  const query = useQuery({
    queryKey: ['backend-health'],
    queryFn: ({ signal }) => fetchBackendHealth(signal),
    refetchInterval: (current) => (current.state.data?.status === 'ok' ? false : RETRY_DELAY_MS),
    retry: true,
    retryDelay: RETRY_DELAY_MS,
  })
  return { isBackendReady: query.data?.status === 'ok' }
}
