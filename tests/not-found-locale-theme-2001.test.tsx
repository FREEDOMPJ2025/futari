import { cleanup, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { cookies } from 'next/headers'
import DashboardNotFound from '@/app/(dashboard)/not-found'
import GlobalNotFound from '@/app/global-not-found'
import NotFound from '@/app/not-found'
import { dictionaries } from '@/lib/i18n/t'

vi.mock('next/headers', () => ({ cookies: vi.fn() }))

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; Path=/`
}

afterEach(() => {
  cleanup()
  for (const name of ['lang', 'futari_theme']) document.cookie = `${name}=; Path=/; Max-Age=0`
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('lang')
})

it.each([
  { lang: undefined, theme: undefined, locale: 'zh-TW' as const },
  { lang: 'en', theme: 'dark', locale: 'en' as const },
  { lang: 'ja', theme: 'dark', locale: 'ja' as const },
])('static 404 follows cookies lang=$lang theme=$theme without request APIs', ({ lang, theme, locale }) => {
  if (lang) setCookie('lang', lang)
  if (theme) setCookie('futari_theme', theme)

  render(<NotFound />)

  const t = dictionaries[locale].notFoundPage
  expect(screen.getByRole('heading').textContent).toBe(t.title)
  expect(document.title).toBe(t.metadataTitle)
  expect(document.documentElement.lang).toBe(locale)
  expect(document.documentElement.getAttribute('data-theme')).toBe(theme ?? null)
  expect(cookies).not.toHaveBeenCalled()
})

it('global 404 applies the theme before hydration', () => {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(<GlobalNotFound />), 'text/html')
  expect(page.head.querySelector('script')?.textContent).toContain('futari_theme')
})

it('dashboard 404 renders in the cookie locale inside the dashboard layout', async () => {
  vi.mocked(cookies).mockResolvedValue(
    new Map([['lang', { name: 'lang', value: 'ja' }]]) as unknown as Awaited<ReturnType<typeof cookies>>,
  )
  render(await DashboardNotFound())
  expect(screen.getByRole('heading').textContent).toBe(dictionaries.ja.notFoundPage.title)
})
