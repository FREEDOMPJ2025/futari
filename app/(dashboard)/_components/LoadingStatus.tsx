'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from '@/lib/i18n/client'

export function LoadingStatus() {
  const { transactionFeed } = useTranslations()
  const [message, setMessage] = useState('')

  useEffect(() => {
    setMessage(transactionFeed.loading)
  }, [transactionFeed.loading])

  return <p role="status" className="sr-only">{message}</p>
}
