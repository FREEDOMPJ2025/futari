'use client'

import { useEffect } from 'react'
import { reportClientError } from '@/lib/observability/reportClientError'
import { useCancelledFetchRecovery } from '@/lib/observability/useCancelledFetchRecovery'
import { ErrorPage } from '@/app/(dashboard)/_components/ErrorPage'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const recovering = useCancelledFetchRecovery(error, 'route-error', 'review')

  useEffect(() => {
    if (recovering) return
    console.error(error)
    reportClientError(error, { area: 'route-error', route: 'review', digest: error.digest })
  }, [error, recovering])

  if (recovering) return null

  return <ErrorPage page="review" reset={reset} digest={error.digest} />
}
