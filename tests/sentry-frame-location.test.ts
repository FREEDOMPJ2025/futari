// @vitest-environment node
/**
 * #1982 — where a stack frame came from: bundle and file-system paths stay
 * exactly as they are (source maps and grouping depend on them), page URLs
 * go through the URL rules. Browser frames come from the browser SDK's own
 * stack parser and the Next.js file-name rewrite, not from hand-written
 * objects. Every value is a placeholder.
 */
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it, beforeAll } from 'vitest'
import * as Browser from '@sentry/browser'
import type { Event, StackFrame } from '@sentry/nextjs'
import { scrubSentryEvent } from '@/lib/observability/sentryScrub'
import { EMAIL } from './_helpers/sentrySensitiveFixtures'

const V = 'FakeValue0001abcdefghij'
const ORIGIN = 'https://futari.example'

function scrubFrames(frames: StackFrame[], extra: Partial<Event> = {}): Event {
  return scrubSentryEvent({ ...extra, exception: { values: [{ type: 'Error', value: 'boom', stacktrace: { frames } }] } })
}

function scrubFrame(frame: Partial<StackFrame>): StackFrame {
  const out = scrubFrames([{ function: 'f', lineno: 1, colno: 2, ...frame }])
  const frames = out.exception?.values?.[0].stacktrace?.frames ?? []
  expect(frames).toHaveLength(1)
  return frames[0]
}

const ASSETS = [
  'app:///_next/static/chunks/app/[locale]/invite/[token]/page-x.js',
  'app:///_next/static/chunks/app/[locale]/outing/[shareToken]/page-0a1b.js',
  'app:///_next/static/chunks/app/[locale]/outing/r/[outingId]/page-0a1b.js',
  `${ORIGIN}/_next/static/chunks/app/%5Blocale%5D/invite/%5Btoken%5D/page-x.js`,
  'app:///_next/server/chunks/ssr/[root-of-the-server]__0c2f._.js',
  '/var/task/.next/server/app/[locale]/outing/[shareToken]/page.js',
  '/var/task/.next/server/chunks/invite/shared.js',
  '/var/task/node_modules/.pnpm/next@16.0.0_react@19.2.0/node_modules/next/dist/server.js',
  'C:\\app\\.next\\server\\app\\outing\\page.js',
  'C:\\app\\node_modules\\pkg\\index.js',
  'file:///srv/app/node_modules/pkg/./index.mjs',
  'webpack-internal:///(rsc)/./app/[locale]/invite/[token]/page.tsx',
  'webpack-internal:///(app-pages-browser)/./app/outing/client.tsx',
]

/** Page URLs, some with words in them that also occur in bundle paths. */
const PAGES = [
  `${ORIGIN}/invite/${V}`,
  `${ORIGIN}/zh-TW/outing/${V}`,
  `${ORIGIN}/?code=${V}`,
  `${ORIGIN}/auth/callback?code=${V}#access_token=${V}`,
  `${ORIGIN}/#${V}`,
  `https://user:${V}@futari.example/records`,
  `app:///invite/${V}`,
  `app:///en/outing/${V}`,
  `app:///auth/callback?code=${V}`,
  `${ORIGIN}/invite/${V}/_next/static/x.js`,
  `${ORIGIN}/invite/${V}/node_modules/x.js`,
  `${ORIGIN}/invite/${V}/.next/server/x.js`,
  `${ORIGIN}/invite/${V}?x=/_next/static/chunks/a.js`,
  `${ORIGIN}/invite/${V}#/_next/static/chunks/a.js`,
  `${ORIGIN}/_next/../invite/${V}`,
  `app:///invite/${V}?x=/node_modules/a.js`,
  `/invite/${V}/node_modules/x.js`,
  `${ORIGIN}/records?from=${EMAIL}`,
  `${ORIGIN}/auth%2Finvite%2F${V}`,
]

describe('frame file names', () => {
  it.each(ASSETS)('keeps a bundle or file path as it is: %s', filename => {
    const frame = { filename, abs_path: filename, module: 'page', function: 'f', lineno: 1, colno: 2 }
    expect(scrubFrame(frame)).toEqual(frame)
  })

  it.each([
    '/srv/app/lib/x.js',
    'C:\\app\\lib\\server.js',
    'node:internal/process/task_queues',
    'webpack://_N_E/./lib/x.ts',
    'file:///srv/app/./lib/x.mjs',
    `${ORIGIN}/records`,
    `${ORIGIN}`,
    'app:///sign-in',
    'chrome-extension://abcdefghijklmnop/content.js',
    '<anonymous>',
  ])('keeps a location with nothing to remove byte for byte: %s', filename => {
    const frame = { filename, abs_path: filename, module: 'm', function: 'f', lineno: 1, colno: 2 }
    expect(scrubFrame(frame)).toEqual(frame)
  })

  it.each(ASSETS)('removes only the query and hash of a bundle path: %s', filename => {
    for (const suffix of [`?dpl=${V}`, `#${V}`, `?a=${V}#${V}`]) {
      const out = scrubFrame({ filename: filename + suffix, abs_path: filename + suffix, module: 'page' })
      expect(out.filename).toBe(filename)
      expect(out.abs_path).toBe(filename)
      expect(out).not.toHaveProperty('module')
    }
  })

  it('removes credentials from a bundle URL', () => {
    expect(scrubFrame({ filename: `https://user:${V}@cdn.example/_next/static/[id]/a.js` }).filename)
      .toBe('https://cdn.example/_next/static/[id]/a.js')
  })

  it.each(PAGES)('cleans a page location: %s', location => {
    for (const frame of [
      { filename: location, module: `m.${V}` },
      { filename: `${ORIGIN}/records`, abs_path: location, module: `m.${V}` },
    ]) {
      const out = scrubFrame(frame)
      expect(JSON.stringify(out)).not.toMatch(/fake|example\.invalid/i)
      expect(out).not.toHaveProperty('module')
      expect(out).toMatchObject({ function: 'f', lineno: 1, colno: 2 })
    }
  })

  it('replaces a function name that holds a sensitive value', () => {
    for (const name of [`${ORIGIN}/invite/${V}`, `f?code=${V}`, `lookup ${EMAIL}`]) {
      expect(scrubFrame({ filename: '/srv/a.js', function: name }).function).toBe('?')
    }
    for (const name of ['POST', 'Foo.#bar', 'Foo.bar [as baz]', 'async Promise.all', 'Object.<anonymous>', '?']) {
      expect(scrubFrame({ filename: '/srv/a.js', function: name }).function).toBe(name)
    }
  })

  it('removes a stack trace whose frames are not a list', () => {
    const value = { type: 'Error', value: 'boom', stacktrace: { frames: { 0: { filename: `/invite/${V}` } } } }
    const out = scrubSentryEvent({ exception: { values: [value] } } as unknown as Event)
    expect(out.exception?.values).toEqual([{ type: 'Error', value: 'boom' }])
  })

  it('never mutates the input frames', () => {
    const frame = Object.freeze({ filename: `${ORIGIN}/invite/${V}`, module: 'm', function: 'f', lineno: 1 })
    expect(scrubFrames([frame]).exception?.values?.[0].stacktrace?.frames?.[0].filename).toBe(`${ORIGIN}/invite/:token`)
    expect(frame.filename).toContain(V)
  })
})

describe('debug images', () => {
  it('cleans code_file to the same value as the frame it belongs to', () => {
    for (const location of [...PAGES, ...ASSETS, `app:///_next/static/chunks/a.js?dpl=${V}`]) {
      const out = scrubFrames([{ filename: location, function: 'f', lineno: 1 }], {
        debug_meta: { images: [{ type: 'sourcemap', code_file: location, debug_id: 'd'.repeat(32) }] },
      })
      const image = out.debug_meta?.images?.[0] as { code_file?: string; debug_id?: string }
      expect(image.code_file).toBe(out.exception?.values?.[0].stacktrace?.frames?.[0].filename)
      expect(image.debug_id).toBe('d'.repeat(32))
      expect(JSON.stringify(out)).not.toMatch(/fake|example\.invalid/i)
    }
  })
})

describe('frames from the browser stack parser and the Next.js file-name rewrite', () => {
  type Rewrite = { processEvent(event: Event): Event }
  let rewrite: Rewrite

  beforeAll(async () => {
    // Not exported by the package; this is the file the browser build uses.
    const file = join(process.cwd(), 'node_modules/@sentry/nextjs/build/esm/client/clientNormalizationIntegration.js')
    const loaded = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as {
      nextjsClientStackFrameNormalizationIntegration(options: Record<string, unknown>): Rewrite
    }
    rewrite = loaded.nextjsClientStackFrameNormalizationIntegration({
      rewriteFramesAssetPrefixPath: '',
      experimentalThirdPartyOriginStackFrames: false,
    })
  })

  function capture(stack: string): { raw: StackFrame[]; frames: StackFrame[] } {
    const raw = Browser.defaultStackParser(stack)
    const event = rewrite.processEvent({ exception: { values: [{ type: 'Error', value: 'boom', stacktrace: { frames: raw } }] } })
    const rewritten = event.exception?.values?.[0].stacktrace?.frames ?? []
    return { raw: rewritten.map(f => ({ ...f })), frames: scrubSentryEvent(event).exception?.values?.[0].stacktrace?.frames ?? [] }
  }

  const PAGE_URLS = PAGES.filter(p => p.startsWith('https:'))
  const CHUNK = `${ORIGIN}/_next/static/chunks/app/%5Blocale%5D/invite/%5Btoken%5D/page-x.js`

  it.each(PAGE_URLS)('Chrome and Safari / Firefox stacks from an inline script: %s', url => {
    for (const stack of [
      `Error: boom\n    at run (${url}:10:5)\n    at ${url}:12:3\n    at n (${CHUNK}:1:200)`,
      `run@${url}:10:5\n@${url}:12:3\nn@${CHUNK}:1:200`,
    ]) {
      const { raw, frames } = capture(stack)
      expect(JSON.stringify(raw)).toMatch(/fake|example\.invalid/i) // control
      expect(raw).toHaveLength(3)
      expect(frames.length).toBeGreaterThan(0)
      expect(JSON.stringify(frames)).not.toMatch(/fake|example\.invalid/i)
      expect(frames.map(f => f.filename)).toContain('app:///_next/static/chunks/app/[locale]/invite/[token]/page-x.js')
    }
  })

  it('keeps route chunks exactly as the SDK produced them', () => {
    const { raw, frames } = capture(
      `Error: boom\n    at a (${CHUNK}:1:2)\n    at b (${ORIGIN}/_next/static/chunks/app/%5Blocale%5D/outing/%5BshareToken%5D/page-y.js:3:4)`,
    )
    expect(frames).toEqual(raw)
    expect(frames.map(f => f.filename)).toEqual([
      'app:///_next/static/chunks/app/[locale]/outing/[shareToken]/page-y.js',
      'app:///_next/static/chunks/app/[locale]/invite/[token]/page-x.js',
    ])
  })
})
