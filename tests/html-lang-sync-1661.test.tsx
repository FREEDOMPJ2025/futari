import { readFileSync } from 'node:fs'
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HtmlLangSync, resolveHtmlLang } from '@/lib/i18n/HtmlLangSync'
import { LOCALE_COOKIE, SUPPORTED_LOCALES } from '@/lib/i18n/locales-meta'

let pathname: string
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

const pairs = SUPPORTED_LOCALES.flatMap((from) =>
  SUPPORTED_LOCALES.filter((to) => from !== to).map((to) => ({ from, to })),
)

function resetDocument() {
  document.documentElement.removeAttribute('lang')
  document.cookie = `${LOCALE_COOKIE}=; path=/; max-age=0`
}

describe('HtmlLangSync (#1661)', () => {
  beforeEach(() => {
    resetDocument()
    pathname = '/dashboard'
  })

  afterEach(() => {
    cleanup()
    resetDocument()
  })

  it.each(pairs)('updates lang when navigating from /$from to /$to', ({ from, to }) => {
    pathname = `/${from}`
    document.documentElement.lang = from
    const { rerender } = render(<HtmlLangSync fallback={from} />)
    expect(document.documentElement.lang).toBe(from)

    pathname = `/${to}`
    rerender(<HtmlLangSync fallback={from} />)
    expect(document.documentElement.lang).toBe(to)
  })

  it('restores lang on back and forward navigation with the switch cookie still set', () => {
    pathname = '/ja'
    const { rerender } = render(<HtmlLangSync fallback="ja" />)
    expect(document.documentElement.lang).toBe('ja')

    document.cookie = `${LOCALE_COOKIE}=en; path=/`
    for (const locale of ['en', 'ja', 'en']) {
      pathname = `/${locale}`
      rerender(<HtmlLangSync fallback="ja" />)
      expect(document.documentElement.lang).toBe(locale)
    }
  })

  it('reads the locale cookie when navigating from a locale path to /dashboard', () => {
    pathname = '/en'
    const { rerender } = render(<HtmlLangSync fallback="zh-TW" />)
    expect(document.documentElement.lang).toBe('en')

    document.cookie = `${LOCALE_COOKIE}=ja; path=/`
    pathname = '/dashboard'
    rerender(<HtmlLangSync fallback="zh-TW" />)
    expect(document.documentElement.lang).toBe('ja')
  })

  it('uses the fallback without a cookie and responds when refresh changes the fallback', () => {
    const { rerender } = render(<HtmlLangSync fallback="en" />)
    expect(document.documentElement.lang).toBe('en')

    rerender(<HtmlLangSync fallback="ja" />)
    expect(document.documentElement.lang).toBe('ja')
  })

  it('uses the locale of a nested path even with a conflicting cookie', () => {
    pathname = '/en/features/outing'
    document.cookie = `${LOCALE_COOKIE}=ja; path=/`
    render(<HtmlLangSync fallback="zh-TW" />)
    expect(document.documentElement.lang).toBe('en')
  })

  it('falls back for an unsupported cookie value or a different cookie name', () => {
    expect(resolveHtmlLang('/dashboard', 'other=ja; lang=fr', 'en')).toBe('en')
    expect(resolveHtmlLang('/dashboard', 'other_lang=ja', 'en')).toBe('en')
    expect(resolveHtmlLang('/dashboard', 'other=ja; lang=zh-CN', 'en')).toBe('zh-CN')
  })

  it('treats an unprefixed public path as the default locale, ignoring a cookie another locale prefetch may have set', () => {
    expect(resolveHtmlLang('/', 'lang=ja', 'en')).toBe('zh-TW')
    expect(resolveHtmlLang('/sign-in', 'lang=en', 'ja')).toBe('zh-TW')
    expect(resolveHtmlLang('/features/outing', 'lang=ja', 'en')).toBe('zh-TW')
    expect(resolveHtmlLang('/dashboard', 'lang=ja', 'en')).toBe('ja')
  })
})

describe('root layout lang wiring (#1661)', () => {
  const layout = readFileSync('app/layout.tsx', 'utf8')

  it('renders the server locale on the html element', () => {
    expect(layout).toMatch(/<html\s+lang=\{locale\}\s+suppressHydrationWarning>/)
  })

  it('mounts HtmlLangSync once inside the body with the server locale', () => {
    const body = layout.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)?.[1] ?? ''
    expect([...body.matchAll(/<HtmlLangSync\b/g)]).toHaveLength(1)
    expect(body).toMatch(/<HtmlLangSync\s+fallback=\{locale\}\s*\/>/)
  })
})
