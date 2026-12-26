'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from '@/lib/i18n/locales-meta'
import { applyThemeToDocument, parseThemePreference, THEME_COOKIE_NAME } from '@/lib/theme'
import type { Translations } from '@/lib/i18n/locales/zh-TW'
import { NotFoundContent } from './not-found-content'

function readCookie(name: string) {
  return document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`))?.slice(name.length + 1)
}

function readLocale(): Locale {
  const value = readCookie(LOCALE_COOKIE)
  return isLocale(value) ? value : DEFAULT_LOCALE
}

const subscribe = () => () => {}

// These 404s are prerendered (or land in Next's bare fallback document), so the
// server cannot read request cookies: locale and theme are applied here.
export function LocalizedNotFound({ copy }: { copy: Record<Locale, Translations['notFoundPage']> }) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE)
  const t = copy[locale]

  useEffect(() => {
    const root = document.documentElement
    root.lang = locale
    root.classList.add('font-fraunces')
    applyThemeToDocument(parseThemePreference(readCookie(THEME_COOKIE_NAME)))
  }, [locale])

  return <NotFoundContent t={t} />
}
