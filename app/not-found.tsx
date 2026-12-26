import { dictionaries } from '@/lib/i18n/t'
import type { Locale } from '@/lib/i18n/locales-meta'
import { LocalizedNotFound } from './localized-not-found'
import './globals.css'
import './fonts/fraunces.css'

// Only the 404 strings cross to the client, not the whole dictionaries.
const copy = Object.fromEntries(
  Object.entries(dictionaries).map(([locale, t]) => [locale, t.notFoundPage]),
) as Record<Locale, (typeof dictionaries)[Locale]['notFoundPage']>

// No request APIs here: this boundary is part of every page tree, so reading
// cookies would turn the static public pages dynamic.
export default function NotFound() {
  return <LocalizedNotFound copy={copy} />
}
