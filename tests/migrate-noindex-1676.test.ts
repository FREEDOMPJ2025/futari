import { describe, expect, it } from 'vitest'
import { generateMetadata } from '@/app/[locale]/migrate/[source]/page'
import sitemap from '@/app/sitemap'
import { SUPPORTED_LOCALES } from '@/lib/i18n/locales-meta'
import { localizedHref } from '@/lib/i18n/path'
import { APP_URL, buildAlternates } from '@/lib/i18n/seo'
import { MIGRATE_SOURCES } from '@/lib/migrate/sources'

const NOINDEX_PATHS = [
  '/en/migrate/cwmoney',
  '/en/migrate/moneybook',
  '/en/migrate/simple-daily-money',
  '/ja/migrate/cwmoney',
  '/ja/migrate/moneybook',
  '/ja/migrate/simple-daily-money',
]

const migrateVariants = Object.keys(MIGRATE_SOURCES).flatMap((source) =>
  SUPPORTED_LOCALES.map((locale) => {
    const path = `/migrate/${source}`
    return { source, locale, path, localizedPath: localizedHref(path, locale) }
  }),
)

describe('Taiwan-focused migration guides (#1676)', () => {
  const entries = sitemap()

  it('omits exactly the six noindexed migration URLs from the sitemap', () => {
    const urls = new Set(entries.map((entry) => entry.url))
    const missingPaths = migrateVariants
      .map(({ localizedPath }) => localizedPath)
      .filter((path) => !urls.has(`${APP_URL}${path}`))
    expect(missingPaths.sort()).toEqual([...NOINDEX_PATHS].sort())
  })

  it('noindexes exactly six migration pages', async () => {
    const robots = await Promise.all(
      migrateVariants.map(async ({ locale, source, localizedPath }) => {
        const metadata = await generateMetadata({ params: Promise.resolve({ locale, source }) })
        return { localizedPath, robots: metadata.robots }
      }),
    )
    const noindexed = robots.filter((page) => page.robots !== undefined)
    expect(noindexed).toHaveLength(6)
    expect(noindexed.map((page) => page.localizedPath).sort()).toEqual([...NOINDEX_PATHS].sort())
  })

  it.each(['en', 'ja'] as const)('keeps the %s Fortune City guide indexable and in the sitemap', async (locale) => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale, source: 'fortune-city' }),
    })
    const url = `${APP_URL}/${locale}/migrate/fortune-city`
    expect(metadata.robots).toBeUndefined()
    const entry = entries.find((candidate) => candidate.url === url)
    expect(entry).toBeDefined()
    expect(entry?.alternates?.languages?.[locale]).toBe(url)
    expect(metadata.alternates?.languages?.[locale]).toBe(url)
  })

  it.each(migrateVariants)('sets robots and hreflang for $localizedPath', async ({
    locale, source, path, localizedPath,
  }) => {
    const metadata = await generateMetadata({ params: Promise.resolve({ locale, source }) })
    const canonical = `${APP_URL}${localizedPath}`
    expect(metadata.alternates?.canonical).toBe(canonical)

    if (NOINDEX_PATHS.includes(localizedPath)) {
      expect(metadata.robots).toEqual({ index: false, follow: true })
      expect(metadata.alternates).toEqual({ canonical })
    } else {
      expect(metadata.robots).toBeUndefined()
      expect(metadata.alternates).toEqual(buildAlternates(path, locale))
    }
  })

  it('excludes noindexed URLs from every sitemap hreflang map', () => {
    const alternateUrls = entries.flatMap((entry) =>
      Object.values(entry.alternates?.languages ?? {}),
    )
    for (const path of NOINDEX_PATHS) {
      expect(alternateUrls).not.toContain(`${APP_URL}${path}`)
    }
  })

  it.each(migrateVariants)('builds consistent hreflang for $localizedPath', ({
    locale, path, localizedPath,
  }) => {
    const alternates = buildAlternates(path, locale)
    if (NOINDEX_PATHS.includes(localizedPath)) {
      expect(alternates).toEqual({ canonical: `${APP_URL}${localizedPath}` })
      return
    }

    const expectedLanguages = Object.fromEntries(
      SUPPORTED_LOCALES.map((language) => [language, localizedHref(path, language)] as const)
        .filter(([, href]) => !NOINDEX_PATHS.includes(href))
        .map(([language, href]) => [language, `${APP_URL}${href}`]),
    )
    expectedLanguages['x-default'] = `${APP_URL}${path}`
    expect(alternates?.languages).toEqual(expectedLanguages)
    expect(entries.find((entry) => entry.url === alternates?.canonical)?.alternates?.languages)
      .toEqual(expectedLanguages)
  })
})
