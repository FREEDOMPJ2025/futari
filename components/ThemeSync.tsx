'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { applyThemeToDocument, parseThemePreference } from '@/lib/theme'

export function ThemeSync() {
  const pathname = usePathname()

  useEffect(() => {
    const sync = () => applyThemeToDocument(parseThemePreference(document.documentElement.dataset.theme))
    sync()
    // Only the media-less tag (server-rendered for an explicit choice, then switched
    // to system) needs this; the media pair follows the OS on its own.
    const query = window.matchMedia?.('(prefers-color-scheme: dark)')
    query?.addEventListener('change', sync)
    return () => query?.removeEventListener('change', sync)
  }, [pathname])

  return null
}
