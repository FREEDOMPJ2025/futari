'use client'

import { useEffect, useRef, useState } from 'react'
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
  const reloadingError = useRef<Error | null>(null)
  // Read the latch on rerender because recording the reload closes the storage guard immediately.
  // eslint-disable-next-line react-hooks/refs
  const latchedError = reloadingError.current
  const recovering = latchedError ? latchedError === error : (
    failedError !== error && isCancelledFetchError(error) &&
    !isNavigatingAway() && canAutoReload()
  )

  useEffect(() => {
    if (!recovering || reloadingError.current) return
    let cancelled = false
    const timer = setTimeout(() => {
      if (reloadingError.current) return
      if (isNavigatingAway() || !canAutoReload()) {
        setFailedError(error)
        return
      }
      void networkReachable().then((ok) => {
        if (cancelled || reloadingError.current) return
        if (!ok || isNavigatingAway() || !canAutoReload() || !markAutoReload()) {
          setFailedError(error)
          return
        }
        reloadingError.current = error
        reportClientError(error, {
          area,
          route: typeof route === 'function' ? route() : route,
          digest: error.digest,
          op: 'auto-reload',
        })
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
