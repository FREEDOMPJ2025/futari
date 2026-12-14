import { describe, it, expect } from 'vitest'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'
import { localizedHref, stripLocaleFromPath } from '@/lib/i18n/path'
import { isMigrateNoindex } from '@/lib/migrate/indexing'
import { SUPPORTED_LOCALES } from '@/lib/i18n/locales-meta'
import { MIGRATE_SOURCES } from '@/lib/migrate/sources'

describe('sitemap.xml', () => {
  const entries = sitemap()
  const urls = entries.map((e) => e.url)

  it('includes every indexable /migrate/* landing page per locale', () => {
    const sources = Object.keys(MIGRATE_SOURCES)
    expect(sources).toContain('splitwise')
    for (const source of sources) {
      for (const locale of SUPPORTED_LOCALES) {
        const path = `/migrate/${source}`
        const localizedPath = localizedHref(path, locale)
        expect(urls.some((url) => new URL(url).pathname === localizedPath))
          .toBe(!isMigrateNoindex(path, locale))
      }
    }
  })

  it('does NOT include /sign-in (consistent with robots.ts disallow)', () => {
    expect(urls.some((u) => u.endsWith('/sign-in'))).toBe(false)
  })

  it('attaches hreflang alternates for all indexable locales plus x-default', () => {
    for (const entry of entries) {
      const path = stripLocaleFromPath(new URL(entry.url).pathname)
      const locales = SUPPORTED_LOCALES.filter((locale) => !isMigrateNoindex(path, locale))
      expect(Object.keys(entry.alternates?.languages ?? {}).sort())
        .toEqual([...locales, 'x-default'].sort())
    }
  })
})

describe('robots.txt', () => {
  const result = robots()
  const rule = Array.isArray(result.rules) ? result.rules[0] : result.rules
  const allow = (Array.isArray(rule.allow) ? rule.allow : [rule.allow]).filter(
    Boolean,
  ) as string[]
  const disallow = (Array.isArray(rule.disallow)
    ? rule.disallow
    : [rule.disallow]
  ).filter(Boolean) as string[]

  it('declares Sitemap directive pointing to /sitemap.xml', () => {
    expect(result.sitemap).toMatch(/\/sitemap\.xml$/)
  })

  it('disallows /sign-in for every locale variant', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const expected = locale === 'zh-TW' ? '/sign-in' : `/${locale}/sign-in`
      expect(disallow).toContain(expected)
    }
  })

  it('disallows /api/ and auth-walled paths', () => {
    expect(disallow).toContain('/api/')
    expect(disallow).toContain('/dashboard')
    expect(disallow).toContain('/onboarding')
  })

  it('explicitly allows the /migrate subtree per locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const expected =
        locale === 'zh-TW' ? '/migrate/' : `/${locale}/migrate/`
      expect(allow).toContain(expected)
    }
  })

  it('does NOT disallow /migrate (must remain crawlable)', () => {
    for (const blocked of disallow) {
      expect(blocked).not.toMatch(/\/migrate(\/|$)/)
    }
  })
})

describe('/android-beta (#1648)', () => {
  it('is not in the sitemap (a temporary tester page, not search content)', () => {
    expect(sitemap().some((e) => e.url.includes('android-beta'))).toBe(false)
  })
})
