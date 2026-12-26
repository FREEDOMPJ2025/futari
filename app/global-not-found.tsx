import type { Viewport } from 'next'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales-meta'
import { THEME_COLOR_METADATA, THEME_INIT_SCRIPT } from '@/lib/theme'
import NotFound from './not-found'

export const viewport: Viewport = { themeColor: THEME_COLOR_METADATA, viewportFit: 'cover' }

export default function GlobalNotFound() {
  return (
    // suppressHydrationWarning: the theme script and the locale sync write to <html>.
    <html lang={DEFAULT_LOCALE} className="font-fraunces" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <NotFound />
      </body>
    </html>
  )
}
