'use client'

import { useEffect } from 'react'
import { applyAppearance, readAppearance } from '@/lib/appearance'

/**
 * Re-applies the stored appearance once the page is interactive. The inline
 * script in <head> sets `data-theme` before first paint, but Next streams the
 * `<meta name="theme-color">` tags after it, so a forced light/dark choice has
 * to be written onto them from here (#1660).
 */
export function AppearanceSync() {
  useEffect(() => {
    applyAppearance(readAppearance())
  }, [])
  return null
}
