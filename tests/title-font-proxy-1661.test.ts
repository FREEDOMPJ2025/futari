// @vitest-environment node
/**
 * #1661 — the zh-TW title stylesheet lives in public/fonts and must skip the
 * auth proxy. The /fonts/ exclusion lets the stylesheet reach the browser.
 */
import { readdirSync } from 'node:fs'
import { describe, it, expect, vi } from 'vitest'
import titleFont from '../lib/i18n/title-font.json'

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({ auth: { getUser: vi.fn(async () => ({ data: { user: null } })) } })),
}))

import { config } from '@/proxy'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'

const ORIGIN = 'https://futari.southern-light.dev'
const matches = (path: string) => unstable_doesMiddlewareMatch({ config, url: `${ORIGIN}${path}` })
const css = titleFont.css
const fontDir = new URL('../public/fonts/noto-sans-tc-title/', import.meta.url)
const fonts = readdirSync(fontDir).filter((name) => /^NotoSansTC-(800|900)\.[0-9a-f]{8}\.woff2$/.test(name))

describe('proxy matcher lets the zh-TW title font through (#1661)', () => {
  it.each([css, ...fonts].map((name) => `/fonts/noto-sans-tc-title/${name}`))('%s skips the proxy', (path) => {
    expect(matches(path)).toBe(false)
  })

  it.each(['/dashboard', '/zh-TW', '/fontscss'])('%s still goes through the proxy', (path) => {
    expect(matches(path)).toBe(true)
  })
})
