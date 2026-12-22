'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from './locales-meta'
import { isPublicLocalizedPath, parseLocaleFromPath } from './path'

export function resolveHtmlLang(pathname: string, cookieHeader: string, fallback: Locale): Locale {
  const urlLocale = parseLocaleFromPath(pathname)
  if (urlLocale) return urlLocale
  // proxy.ts rewrites an unprefixed public path (`/`, `/sign-in`) to the default
  // locale and ignores the cookie there; the cookie can also be rewritten by a
  // prefetch of another locale's link, so do not read it for these paths.
  if (isPublicLocalizedPath(pathname)) return DEFAULT_LOCALE

  const prefix = `${LOCALE_COOKIE}=`
  const value = cookieHeader.split(';').map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))?.slice(prefix.length)
  return isLocale(value) ? value : fallback
}

export function HtmlLangSync({ fallback }: { fallback: Locale }) {
  const pathname = usePathname()

  useLayoutEffect(() => {
    const lang = resolveHtmlLang(pathname, document.cookie, fallback)
    const html = document.documentElement
    if (html.lang !== lang) html.lang = lang
  }, [pathname, fallback])

  return null
}
