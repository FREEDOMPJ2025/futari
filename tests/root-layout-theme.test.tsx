import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { cookies } from 'next/headers'
import RootLayout, { generateViewport } from '@/app/session-document'
import { THEME_COLOR_METADATA, THEME_COLORS } from '@/lib/theme'

vi.mock('next/headers', () => ({ cookies: vi.fn() }))
vi.mock('@/lib/i18n/t', async () => ({
  getLocale: async () => 'zh-TW',
  dictionaries: { 'zh-TW': (await import('@/lib/i18n/locales/zh-TW')).zhTW },
}))
vi.mock('@/components/ThemeSync', () => ({ ThemeSync: () => <span data-theme-sync /> }))
vi.mock('@/components/InAppBrowserGuardLazy', () => ({ InAppBrowserGuardLazy: () => null }))
vi.mock('@/app/providers', () => ({ PostHogProvider: ({ children }: { children: React.ReactNode }) => children }))
vi.mock('@/app/posthog-pageview', () => ({ PostHogPageView: () => null }))
vi.mock('@/app/vercel-insights', () => ({ VercelInsights: () => null }))
vi.mock('@/app/google-analytics', () => ({ GoogleAnalyticsGate: () => null }))

it.each([
  { cookie: 'dark', theme: 'dark', themeColor: THEME_COLORS.dark },
  { cookie: 'light', theme: 'light', themeColor: THEME_COLORS.light },
  { cookie: undefined, theme: null, themeColor: THEME_COLOR_METADATA },
  { cookie: 'garbage', theme: null, themeColor: THEME_COLOR_METADATA },
])('renders the first-paint theme for cookie $cookie', async ({ cookie, theme, themeColor }) => {
  const store = new Map(cookie === undefined ? [] : [['futari_theme', { name: 'futari_theme', value: cookie }]])
  vi.mocked(cookies).mockResolvedValue(store as unknown as Awaited<ReturnType<typeof cookies>>)

  const markup = renderToStaticMarkup(await RootLayout({ children: <main /> }))
  const page = new DOMParser().parseFromString(markup, 'text/html')
  expect(page.documentElement.getAttribute('data-theme')).toBe(theme)
  expect(page.body.querySelector('[data-theme-sync]')).not.toBeNull()
  expect((await generateViewport()).themeColor).toEqual(themeColor)
})
