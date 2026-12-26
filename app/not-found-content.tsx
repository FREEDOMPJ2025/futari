import Link from 'next/link'
import type { Translations } from '@/lib/i18n/locales/zh-TW'

export function NotFoundContent({ t }: { t: Translations['notFoundPage'] }) {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 py-16 text-center bg-bg">
      {/* Rendered here, not via `metadata`: the client keeps it in step with the
          chosen locale, and it survives the client render of a thrown notFound(). */}
      <title>{t.metadataTitle}</title>
      <div className="max-w-md w-full">
        <h1 className="font-serif font-medium text-ink text-page mb-3">
          {t.title}
        </h1>
        <p className="text-sm leading-relaxed mb-8 text-ink-2">
          {t.body}
        </p>

        <Link
          href="/dashboard"
          className="w-full inline-flex items-center justify-center gap-2 rounded-bubble font-medium oik-btn transition-opacity duration-150 h-12 px-6 text-base bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
        >
          {t.linkLedger}
        </Link>

        <Link
          href="/"
          className="block mt-6 text-sm underline-offset-4 hover:underline focus-visible:oik-focus-ring outline-none text-ink-2"
        >
          {t.linkHome}
        </Link>
      </div>
    </main>
  )
}
