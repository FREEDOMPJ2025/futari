// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyWorkerSecurityHeaders } from '../worker-security'

describe('Workers host-specific response headers (#2005)', () => {
  it.each([
    ['futari.southern-light.dev', 'max-age=63072000', null],
    ['futari.account.workers.dev', null, 'noindex'],
    ['preview-futari.account.workers.dev', null, 'noindex'],
    ['localhost:8788', null, null],
    ['preview.southern-light.dev', null, null],
    ['futari.account.workers.dev.example.org', null, null],
  ])('applies the policy for %s', async (host, hsts, robots) => {
    const response = new Response('healthy', {
      headers: [['Set-Cookie', 'first=1'], ['Set-Cookie', 'second=2'], ['Cache-Control', 'no-store']],
    })
    const result = applyWorkerSecurityHeaders(new Request(`https://${host}/health`), response)
    expect(result.status).toBe(200)
    expect(result.headers.get('Strict-Transport-Security')).toBe(hsts)
    expect(result.headers.get('X-Robots-Tag')).toBe(robots)
    expect(result.headers.get('Cache-Control')).toBe('no-store')
    expect(result.headers.getSetCookie()).toEqual(['first=1', 'second=2'])
    expect(await result.text()).toBe('healthy')
  })

  it('keeps immutable redirects intact', () => {
    const original = Response.redirect('https://futari.southern-light.dev/sign-in', 307)
    const result = applyWorkerSecurityHeaders(new Request('https://futari.account.workers.dev/dashboard'), original)
    expect(result.status).toBe(307)
    expect(result.headers.get('Location')).toBe('https://futari.southern-light.dev/sign-in')
    expect(result.headers.get('X-Robots-Tag')).toBe('noindex')
  })

  it.each([['nofollow', 'nofollow, noindex'], ['noindex, nofollow', 'noindex, nofollow']])(
    'preserves existing robots directives (%s)',
    (before, after) => {
      const original = new Response(null, { status: 404, headers: { 'X-Robots-Tag': before } })
      const result = applyWorkerSecurityHeaders(new Request('https://futari.account.workers.dev/missing'), original)
      expect(result.status).toBe(404)
      expect(result.headers.get('X-Robots-Tag')).toBe(after)
    },
  )
})

it('writes host-specific asset headers and only removes public diagnostic copies', () => {
  const workspace = mkdtempSync(join(tmpdir(), 'futari-workers-assets-'))
  try {
    const assets = join(workspace, '.open-next', 'assets')
    const metadata = join(workspace, '.open-next', 'server-functions', 'default', '.next')
    mkdirSync(assets, { recursive: true })
    mkdirSync(metadata, { recursive: true })
    mkdirSync(join(workspace, '.next'))
    writeFileSync(join(workspace, '.offline-basic.build.json'), JSON.stringify({ scriptHashes: ["'sha256-fixture'"] }))
    writeFileSync(join(workspace, '.next', 'BUILD_ID'), 'internal-build-id')
    writeFileSync(join(metadata, 'BUILD_ID'), 'worker-build-id')
    writeFileSync(join(assets, 'BUILD_ID'), 'public-build-id')
    writeFileSync(join(assets, 'sw.js.map'), '{}')
    writeFileSync(join(assets, 'sw.js'), 'self.addEventListener("install", () => {});')

    const script = resolve('scripts/build-workers-asset-headers.ts')
    execFileSync(process.execPath, [script], { cwd: workspace })

    const headers = readFileSync(join(assets, '_headers'), 'utf8')
    expect(headers).toContain('https://futari.southern-light.dev/*\n  Strict-Transport-Security: max-age=63072000')
    expect(headers).toContain('https://:worker.:account.workers.dev/*\n  X-Robots-Tag: noindex')
    expect(headers).toContain('/sw.js\n  Cache-Control: no-store, max-age=0')
    expect(headers).toContain("'sha256-fixture'")
    expect(existsSync(join(assets, 'BUILD_ID'))).toBe(false)
    expect(existsSync(join(assets, 'sw.js.map'))).toBe(false)
    expect(readFileSync(join(assets, 'sw.js'), 'utf8')).toBe('self.addEventListener("install", () => {});')
    expect(readFileSync(join(workspace, '.next', 'BUILD_ID'), 'utf8')).toBe('internal-build-id')
    expect(readFileSync(join(metadata, 'BUILD_ID'), 'utf8')).toBe('worker-build-id')
  } finally {
    rmSync(workspace, { recursive: true, force: true })
  }
})
