import { cookies } from 'next/headers'
import type { Viewport } from 'next'
import { getLocale } from '@/lib/i18n/t'
import { parseThemePreference, THEME_COOKIE_NAME, THEME_COLORS } from '@/lib/theme'
import { Document, viewport } from './document'

export { metadata } from './document'

async function getTheme() {
  return parseThemePreference((await cookies()).get(THEME_COOKIE_NAME)?.value)
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme()
  return theme === 'system' ? viewport : { ...viewport, themeColor: THEME_COLORS[theme] }
}

export default async function SessionDocument({ children }: { children: React.ReactNode }) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()])
  return <Document locale={locale} theme={theme}>{children}</Document>
}
