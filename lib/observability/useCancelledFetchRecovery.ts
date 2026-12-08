'use client'

import { useEffect, useState } from 'react'
import { canAutoReload, markAutoReload, networkReachable } from './autoReload'
import { isCancelledFetchError, isNavigatingAway } from './navigatingAway'
import { reportClientError, type ClientErrorTags } from './reportClientError'

// Give the connection time to settle before probing (#1948).
const RECOVER_DELAY_MS = 1000

export function useCancelledFetchRecovery(
  error: Error & { digest?: string },
  area: ClientErrorTags['area'],
  route: string | (() => string | undefined),
): boolean {
  const [failedError, setFailedError] = useState<Error | null>(null)
  const recovering = failedError !== error &&
    isCancelledFetchError(error) && !isNavigatingAway() && canAutoReload()

  useEffect(() => {
    if (!recovering) return
    let cancelled = false
    const timer = setTimeout(() => {
      if (isNavigatingAway() || !canAutoReload()) {
        setFailedError(error)
        return
      }
      void networkReachable().then((ok) => {
        if (cancelled) return
        if (!ok || isNavigatingAway() || !canAutoReload()) {
          setFailedError(error)
          return
        }
        reportClientError(error, {
          area,
          route: typeof route === 'function' ? route() : route,
          digest: error.digest,
          op: 'auto-reload',
        })
        markAutoReload()
        window.location.reload()
      })
    }, RECOVER_DELAY_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [area, error, recovering, route])

  return recovering
}
