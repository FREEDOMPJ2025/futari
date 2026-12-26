'use client'

import { useEffect } from 'react'
import { LOCALE_COOKIE, type Locale } from '@/lib/i18n/locales-meta'

export function SyncPublicLocale({ locale }: { locale: Locale }) {
  useEffect(() => {
    const current = `${LOCALE_COOKIE}=${locale}`
    if (!document.cookie.split('; ').includes(current)) {
      // This preference follows the public URL into OAuth and the ledger.
      document.cookie = `${current}; Path=/; Max-Age=31536000; SameSite=Lax`
    }
  }, [locale])

  return null
}
