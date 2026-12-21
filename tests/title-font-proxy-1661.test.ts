// @vitest-environment node
/**
 * #1661 — the zh-TW title stylesheet lives in public/fonts and must skip the
 * auth proxy. woff2 already skipped by extension; title.css did not, so the
 * browser received the sign-in HTML and titles stayed on PingFang TC.
 */
import { describe, it, expect, vi } from 'vitest'

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({ auth: { getUser: vi.fn(async () => ({ data: { user: null } })) } })),
}))

import { config } from '@/proxy'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'

const ORIGIN = 'https://futari.southern-light.dev'
const matches = (path: string) => unstable_doesMiddlewareMatch({ config, url: `${ORIGIN}${path}` })

describe('proxy matcher lets the zh-TW title font through (#1661)', () => {
  it.each([
    '/fonts/noto-sans-tc-title/title.css',
    '/fonts/noto-sans-tc-title/NotoSansTC-900.woff2',
  ])('%s skips the proxy', (path) => {
    expect(matches(path)).toBe(false)
  })

  it.each(['/dashboard', '/zh-TW', '/fontscss'])('%s still goes through the proxy', (path) => {
    expect(matches(path)).toBe(true)
  })
})
