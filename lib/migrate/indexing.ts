import type { Locale } from '@/lib/i18n/locales-meta'

// Competitor apps used mainly in Taiwan: their en / ja guides have little audience,
// so they are noindexed to stop competing for crawl attention (#1676). zh-TW and
// zh-CN stay indexed. Criteria: docs/superpowers/specs/migrate-pages-design.md
// Remove a source's entry to restore its indexing, sitemap entries, and hreflang.
const NOINDEX_LOCALES = new Map<string, readonly Locale[]>([
  ['/migrate/cwmoney', ['en', 'ja']],
  ['/migrate/fortune-city', ['en', 'ja']],
  ['/migrate/moneybook', ['en', 'ja']],
  ['/migrate/simple-daily-money', ['en', 'ja']],
])

export function isMigrateNoindex(path: string, locale: Locale): boolean {
  return NOINDEX_LOCALES.get(path)?.includes(locale) ?? false
}
