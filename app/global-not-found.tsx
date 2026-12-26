import type { Metadata } from 'next'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales-meta'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { NotFoundContent } from './not-found-content'
import './globals.css'
import './fonts/fraunces.css'

export const metadata: Metadata = { title: zhTW.notFoundPage.metadataTitle }

export default function GlobalNotFound() {
  return (
    <html lang={DEFAULT_LOCALE} className="font-fraunces">
      <body className="antialiased">
        <NotFoundContent t={zhTW.notFoundPage} />
      </body>
    </html>
  )
}
