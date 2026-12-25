/**
 * #1982 — load one of the real Sentry configs (`sentry.server.config.ts`,
 * `sentry.edge.config.ts`, `lib/observability/sentryClient.ts`) with its
 * DSN pointed at a local HTTP receiver, drive every SDK entry point with
 * placeholder sensitive values, and return the request bodies exactly as
 * the SDK sent them.
 *
 * Call from a file that runs in the `node` vitest environment. Each config
 * gets its own test file: `Sentry.init` sets process-wide state (OpenTelemetry
 * providers, console instrumentation) that a second init in the same worker
 * would not reset.
 */
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { gunzipSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  ACCESS_TOKEN,
  BEARER,
  CODE_VERIFIER,
  COOKIE_TEXT,
  EMAIL,
  JWT,
  OAUTH_CODE,
  OAUTH_CODE_UUID,
  OAUTH_STATE,
  OBSERVABILITY_TAGS,
  PASSWORD,
  REFRESH_TOKEN,
  USER_ID,
  USERNAME,
  authPayload,
  findLeaks,
} from './sentrySensitiveFixtures'

export interface HttpSink {
  dsn: string
  bodies: string[]
  close(): Promise<void>
}

/** A Sentry ingest stand-in on 127.0.0.1 that keeps every request body. */
export async function startHttpSink(): Promise<HttpSink> {
  const bodies: string[] = []
  const server = createServer((req, res) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      let body = Buffer.concat(chunks)
      if (req.headers['content-encoding'] === 'gzip') body = gunzipSync(body)
      bodies.push(body.toString('utf8'))
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end('{}')
    })
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  return {
    dsn: `http://public@127.0.0.1:${port}/1`,
    bodies,
    close: () => new Promise<void>(resolve => server.close(() => resolve())),
  }
}

/** Documentation-range address (RFC 5737). */
const DOC_IP = '203.0.113.9'

export type SentryModule = typeof import('@sentry/nextjs')

/** One envelope item: its header and parsed payload. */
export interface EnvelopeItem {
  type: string
  payload: Record<string, unknown>
}

export function parseEnvelopes(bodies: string[]): EnvelopeItem[] {
  const items: EnvelopeItem[] = []
  for (const body of bodies) {
    const lines = body.split('\n').filter(line => line !== '')
    for (let i = 1; i + 1 < lines.length; i += 2) {
      const header = JSON.parse(lines[i]) as { type: string }
      items.push({ type: header.type, payload: JSON.parse(lines[i + 1]) as Record<string, unknown> })
    }
  }
  return items
}

/**
 * Load `configModule` the way production does: deploy env `production`,
 * DSN and release from the environment. Console output is silenced before
 * the SDK wraps `console`, so the wrapper still sees every call.
 *
 * Deploys always carry a release, and the SDK sends release-health sessions
 * only when one is set. `SENTRY_RELEASE` takes precedence over the CI
 * variables the SDK also reads (`GITHUB_SHA`, …), so every machine sends the
 * same items.
 */
export async function loadConfig(configModule: () => Promise<unknown>, dsn: string): Promise<SentryModule> {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_DEPLOY_ENV', 'production')
  vi.stubEnv('SENTRY_DSN', dsn)
  vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn)
  vi.stubEnv('SENTRY_RELEASE', 'test-release')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  await configModule()
  const Sentry = (await import('@sentry/nextjs')) as SentryModule
  const client = Sentry.getClient()
  if (!client) throw new Error('config did not initialize a Sentry client')
  // Production samples 10% of traces; the test needs the one span it starts.
  client.getOptions().tracesSampleRate = 1
  return Sentry
}

/** The message of the event that carries the observability tags. */
export const TAGGED_EVENT_MESSAGE = 'exchangeCodeForSession failed: AuthApiError'

/**
 * Every way a value reaches a payload: events (exception, message, extra,
 * contexts, tags, user, request), console logs and breadcrumbs, logger
 * attributes, span attributes.
 */
export async function driveScenario(Sentry: SentryModule): Promise<void> {
  const payload = authPayload()
  const json = JSON.stringify(payload)
  const scope = Sentry.getIsolationScope()

  scope.setUser({ id: USER_ID, email: EMAIL, username: USERNAME, ip_address: DOC_IP })
  scope.setTag('platform', OBSERVABILITY_TAGS.platform)
  scope.setTag('auth_hint', `access_token=${ACCESS_TOKEN}`)
  scope.setTag('contact', EMAIL)
  scope.setExtra('auth', payload)
  scope.setExtra('auth_json', json)
  scope.setContext('auth_state', { ...payload, note: `code_verifier=${CODE_VERIFIER}` })
  scope.setSDKProcessingMetadata({
    normalizedRequest: {
      url: `https://futari.example/auth/callback?code=${OAUTH_CODE}&state=${OAUTH_STATE}`,
      method: 'GET',
      query_string: `code=${OAUTH_CODE}&code_verifier=${CODE_VERIFIER}`,
      headers: { cookie: COOKIE_TEXT, authorization: `Bearer ${BEARER}`, 'user-agent': 'UA' },
      cookies: { 'sb-demo-auth-token.0': COOKIE_TEXT },
      data: json,
    },
  })

  // Console arguments → logs (consoleLoggingIntegration) and breadcrumbs.
  console.error('debug payload', payload)
  console.error(json)
  console.error(json.slice(0, json.indexOf(REFRESH_TOKEN) + 8))
  console.error(JSON.stringify({ body: json }))
  console.error(JSON.stringify({ outer: JSON.stringify({ middle: JSON.stringify({ inner: json }) }) }))
  console.warn(`callback params code=${OAUTH_CODE}&code_verifier=${CODE_VERIFIER}&state=${OAUTH_STATE}`)
  console.warn('callback params', `code=${OAUTH_CODE_UUID}`)
  console.error('cookie header', COOKIE_TEXT)
  console.warn(`authorization: Bearer ${BEARER}`)
  console.warn('token', JWT)
  console.error(`lookup failed for ${EMAIL} ${USER_ID}`)
  console.error('%s failed: %o', 'refresh', payload)
  console.error('values', 1, true, null, undefined, BigInt(10), Symbol('s'), { password: PASSWORD })
  console.error(`head access_token=${ACCESS_TOKEN} ${'y'.repeat(300_000)}`)
  const cyclic: Record<string, unknown> = { refresh_token: REFRESH_TOKEN }
  cyclic.self = cyclic
  console.error('cyclic', cyclic)
  const err = new Error(`refresh failed ${JSON.stringify({ refresh_token: REFRESH_TOKEN })}`, {
    cause: new Error(`cause access_token=${ACCESS_TOKEN} email=${EMAIL}`),
  })
  console.error(err)
  // Values the SDK only turns into text after the log hook ran.
  const callback = new URL(`https://futari.example/auth/callback?code=${OAUTH_CODE}#access_token=${ACCESS_TOKEN}`)
  console.error('callback url', callback, { nested: [callback] })
  console.error('cookie:', COOKIE_TEXT)
  console.error('cookie:', { theme: PASSWORD }, PASSWORD)
  console.warn('pairs', [['code_verifier', CODE_VERIFIER]])
  Sentry.logger.warn(Sentry.logger.fmt`cookie: ${`theme=dark; sid=${PASSWORD}`}`)

  Sentry.addBreadcrumb({
    category: 'auth',
    message: json,
    data: { access_token: ACCESS_TOKEN, nested: { refresh_token: REFRESH_TOKEN }, note: `email=${EMAIL}` },
  })

  Sentry.logger.error('auth log', {
    access_token: ACCESS_TOKEN,
    detail_text: json,
    contact: EMAIL,
    area: 'auth',
  })
  Sentry.logger.warn(Sentry.logger.fmt`auth payload ${json}`)

  Sentry.startSpan(
    {
      name: 'auth op',
      op: 'auth.exchange',
      forceTransaction: true,
      attributes: { access_token: ACCESS_TOKEN, 'enduser.email': EMAIL, body: json },
    },
    () => {},
  )
  // The span name also goes out in the envelope header (`trace.transaction`).
  Sentry.startSpan(
    { name: `GET /invite/${PASSWORD}`, op: 'auth.invite', forceTransaction: true, attributes: { 'sentry.source': 'custom' } },
    span => {
      Sentry.startSpan(
        { name: 'child', links: [{ context: span.spanContext(), attributes: { access_token: ACCESS_TOKEN } }] },
        () => {},
      )
      Sentry.captureException(new Error('inside a span'), { fingerprint: ['{{ default }}', `email=${EMAIL}`] })
    },
  )

  // Events.
  Sentry.captureException(err)
  Sentry.captureMessage(`message ${json}`)
  Sentry.captureException(new Error(TAGGED_EVENT_MESSAGE), {
    tags: {
      area: OBSERVABILITY_TAGS.area,
      op: OBSERVABILITY_TAGS.op,
      error_code: OBSERVABILITY_TAGS.error_code,
      entry: OBSERVABILITY_TAGS.entry,
      route: OBSERVABILITY_TAGS.route,
      provider: OBSERVABILITY_TAGS.provider,
      digest: OBSERVABILITY_TAGS.digest,
    },
    extra: { status: 400 },
  })

  const { _INTERNAL_flushLogsBuffer } = await import('@sentry/core')
  const client = Sentry.getClient()
  if (client) _INTERNAL_flushLogsBuffer(client)
  await Sentry.flush(5000)
}

/**
 * The shared suite: one config, one receiver, every payload checked as
 * text (nothing sensitive anywhere) and as items (the observability fields
 * and the event itself still arrive).
 */
export function defineEnvelopeSuite(configModule: () => Promise<unknown>): void {
  describe('envelopes sent to a local receiver', () => {
    let sink: HttpSink
    let bodies: string[] = []
    let items: EnvelopeItem[] = []

    beforeAll(async () => {
      sink = await startHttpSink()
      const Sentry = await loadConfig(configModule, sink.dsn)
      try {
        await driveScenario(Sentry)
      } finally {
        await Sentry.close(5000)
      }
      bodies = [...sink.bodies]
      items = parseEnvelopes(bodies)
    }, 30_000)

    afterAll(async () => {
      vi.restoreAllMocks()
      vi.unstubAllEnvs()
      await sink?.close()
    })

    it('delivers events, logs, a transaction and sessions', () => {
      const types = new Set(items.map(item => item.type))
      expect(types).toContain('event')
      expect(types).toContain('log')
      expect(types).toContain('transaction')
      expect(types).toContain('session')
    })

    it('contains no placeholder sensitive value in any request body', () => {
      expect(findLeaks(bodies.join('\n'))).toEqual([])
      expect(bodies.join('\n')).not.toContain(DOC_IP)
    })

    it('sends a trace header with a cleaned transaction name', () => {
      const headers = bodies.map(body => JSON.parse(body.split('\n')[0]) as { trace?: { transaction?: string } })
      expect(headers.map(header => header.trace?.transaction)).toContain('GET /invite/:token')
    })

    it('sends a URL logged as an object with its query values masked', () => {
      const logs = items
        .filter(item => item.type === 'log')
        .flatMap(item => (item.payload.items as Array<{ attributes: Record<string, { value: unknown }> }>) ?? [])
      expect(logs.map(log => log.attributes['sentry.message.parameter.0']?.value))
        .toContain('https://futari.example/auth/callback?code=<masked>')
    })

    it('sends sessions without the user identity', () => {
      const sessions = items.filter(item => item.type === 'session')
      expect(sessions.length).toBeGreaterThan(0)
      for (const { payload } of sessions) {
        expect(payload).not.toHaveProperty('did')
        expect(payload.attrs).not.toHaveProperty('ip_address')
        expect(JSON.stringify(payload)).not.toContain(DOC_IP)
        expect(payload).toMatchObject({ attrs: { release: 'test-release' } })
        expect(payload.status).toEqual(expect.any(String))
      }
    })

    it('keeps the observability tags and extra of the tagged event', () => {
      const event = items.find(item =>
        item.type === 'event' &&
        JSON.stringify(item.payload.exception ?? '').includes(TAGGED_EVENT_MESSAGE))
      expect(event).toBeDefined()
      const payload = event!.payload as { tags: Record<string, string>; extra: Record<string, unknown> }
      expect(payload.tags).toMatchObject(OBSERVABILITY_TAGS)
      expect(payload.extra.status).toBe(400)
    })

    it('keeps console log bodies readable', () => {
      const logs = items
        .filter(item => item.type === 'log')
        .flatMap(item => (item.payload.items as Array<{ body: string }>) ?? [])
      expect(logs.some(log => log.body.startsWith('debug payload'))).toBe(true)
      expect(logs.some(log => log.body.startsWith('cookie header'))).toBe(true)
    })
  })
}
