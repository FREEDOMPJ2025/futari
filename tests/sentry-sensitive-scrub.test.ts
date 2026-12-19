// @vitest-environment node
/**
 * #1982 — sensitive-field redaction in every place the scrub hooks see:
 * free text (messages, exception values, log bodies, breadcrumb messages),
 * console arguments, `extra`, `contexts`, `tags`, `user`, breadcrumb data,
 * log attributes, span data and release-health sessions. All values are placeholders
 * (tests/_helpers/sentrySensitiveFixtures.ts).
 *
 * The end-to-end check through the real configs and a local HTTP receiver
 * is tests/sentry-sensitive-envelope-*.test.ts.
 */
import { describe, expect, it, vi } from 'vitest'
import type { Breadcrumb, Event, Log } from '@sentry/nextjs'
import {
  scrubSentryBreadcrumb,
  scrubSentryEvent,
  scrubSentryLog,
  scrubSentryEnvelope,
  scrubSentrySpan,
  sentryScrubIntegration,
} from '@/lib/observability/sentryScrub'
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
} from './_helpers/sentrySensitiveFixtures'

type SpanJSON = Parameters<typeof scrubSentrySpan>[0]

const payload = authPayload()
const json = JSON.stringify(payload)

/** Free-text shapes; each must come out without a placeholder value. */
const TEXT_CASES: Array<[name: string, text: string]> = [
  ['JSON object text', json],
  ['JSON text after a label', `debug payload ${json}`],
  ['JSON text, form A', json.slice(0, json.indexOf(REFRESH_TOKEN) + 8)],
  ['JSON text, form B', json.slice(0, -2)],
  ['JSON nested in a JSON string', JSON.stringify({ body: json })],
  ['JSON nested three levels deep', JSON.stringify({ a: JSON.stringify({ b: JSON.stringify({ c: json }) }) })],
  ['camelCase and upper-case keys', `{"accessToken":"${ACCESS_TOKEN}","REFRESH-TOKEN":"${REFRESH_TOKEN}"}`],
  ['single-quoted keys', `{ 'access_token': '${ACCESS_TOKEN}', 'email': '${EMAIL}' }`],
  ['query-string form', `code=${OAUTH_CODE}&code_verifier=${CODE_VERIFIER}&state=${OAUTH_STATE}`],
  ['key: value form', `refresh_token: ${REFRESH_TOKEN}, password: ${PASSWORD}`],
  ['UUID-shaped code value', `code=${OAUTH_CODE_UUID}`],
  ['cookie header text', COOKIE_TEXT],
  ['bearer header text', `authorization: Bearer ${BEARER}`],
  ['bare bearer value', `sent Bearer ${BEARER} upstream`],
  ['bare JWT', `token ${JWT}`],
  ['email and user id in prose', `lookup failed for ${EMAIL} ${USER_ID}`],
  ['URL-encoded email', `contact=user%40example.invalid`],
  ['absolute URL with OAuth parameters', `fetch failed: https://futari.example/auth/callback?code=${OAUTH_CODE}&state=${OAUTH_STATE}`],
]

function expectNoLeak(value: unknown): void {
  expect(findLeaks(JSON.stringify(value))).toEqual([])
}

describe('free text', () => {
  it.each(TEXT_CASES)('redacts sensitive values in log messages: %s', (_name, text) => {
    expectNoLeak(scrubSentryLog({ level: 'error', message: text } as Log))
  })

  it.each(TEXT_CASES)('redacts sensitive values in exception values: %s', (_name, text) => {
    expectNoLeak(scrubSentryEvent({ exception: { values: [{ type: 'Error', value: text }] } }))
  })

  it.each(TEXT_CASES)('redacts sensitive values in event and breadcrumb messages: %s', (_name, text) => {
    expectNoLeak(scrubSentryEvent({ message: text, logentry: { message: text, params: [text] } }))
    expectNoLeak(scrubSentryBreadcrumb({ category: 'console', message: text }))
  })

  it('keeps surrounding text and non-sensitive keys readable', () => {
    const out = scrubSentryLog({ level: 'error', message: `debug payload ${json}` } as Log)
    expect(out.message).toMatch(/^debug payload /)
    expect(out.message).toContain('"token_type":"bearer"')
    expect(out.message).toContain('"expires_at":1700000000')
    expect(out.message).toContain('"provider":"google"')
  })

  it('bounds the work on long text and never passes its tail through', () => {
    const text = `head access_token=${ACCESS_TOKEN} ${'y'.repeat(300_000)} refresh_token=${REFRESH_TOKEN}`
    const out = scrubSentryLog({ level: 'error', message: text } as Log)
    expectNoLeak(out)
    expect((out.message as string).length).toBeLessThan(40_000)
  })
})

describe('structured payloads', () => {
  it('redacts sensitive keys in console arguments', () => {
    const err = new Error(`refresh failed ${JSON.stringify({ refresh_token: REFRESH_TOKEN })}`)
    const cyclic: Record<string, unknown> = { access_token: ACCESS_TOKEN }
    cyclic.self = cyclic
    const out = scrubSentryBreadcrumb({
      category: 'console',
      data: { logger: 'console', arguments: ['debug payload', payload, json, err, cyclic, 1, null, true] },
    })
    expectNoLeak(out)
    expect((out.data?.arguments as unknown[])[0]).toBe('debug payload')
    expect((out.data?.arguments as unknown[]).slice(5)).toEqual([1, null, true])
  })

  it('redacts sensitive keys and values in extra', () => {
    const out = scrubSentryEvent({
      extra: { status: 400, auth: payload, auth_json: json, note: `email=${EMAIL}`, password: PASSWORD },
    })
    expectNoLeak(out)
    expect(out.extra?.status).toBe(400)
  })

  it('redacts sensitive keys and values in every context', () => {
    const out = scrubSentryEvent({
      contexts: {
        auth_state: { ...payload, note: `code_verifier=${CODE_VERIFIER}` },
        response: { headers: { 'set-cookie': COOKIE_TEXT }, status_code: 401 },
        trace: { trace_id: 'a'.repeat(32), span_id: 'b'.repeat(16), data: { 'user.email': EMAIL, body: json } },
        os: { name: 'linux' },
      },
    })
    expectNoLeak(out)
    expect(out.contexts?.trace?.trace_id).toBe('a'.repeat(32))
    expect(out.contexts?.trace?.span_id).toBe('b'.repeat(16))
    expect(out.contexts?.os).toEqual({ name: 'linux' })
    expect(out.contexts?.response?.status_code).toBe(401)
  })

  it('redacts sensitive tag values and keeps observability tags as they are', () => {
    const out = scrubSentryEvent({
      tags: { ...OBSERVABILITY_TAGS, auth_hint: `access_token=${ACCESS_TOKEN}`, contact: EMAIL, code: OAUTH_CODE },
    })
    expectNoLeak(out)
    expect(out.tags).toMatchObject(OBSERVABILITY_TAGS)
  })

  it('removes identifying user fields', () => {
    const out = scrubSentryEvent({
      user: { id: USER_ID, email: EMAIL, username: USERNAME, ip_address: '203.0.113.9' },
    })
    expectNoLeak(out)
    expect(JSON.stringify(out)).not.toContain('203.0.113.9')
  })

  it('redacts sensitive keys and values in breadcrumb data', () => {
    const out = scrubSentryBreadcrumb({
      category: 'auth',
      data: { access_token: ACCESS_TOKEN, nested: { refresh_token: REFRESH_TOKEN }, note: `email=${EMAIL}`, count: 2 },
    } as Breadcrumb)
    expectNoLeak(out)
    expect(out.data?.count).toBe(2)
  })

  it('redacts sensitive keys and values in log attributes', () => {
    const out = scrubSentryLog({
      level: 'error',
      message: 'auth log',
      attributes: {
        access_token: ACCESS_TOKEN,
        detail_text: json,
        contact: EMAIL,
        'user.id': USER_ID,
        'user.email': EMAIL,
        'user.name': USERNAME,
        'sentry.message.parameter.0': json,
        area: 'auth',
        'sentry.release': 'v1.10.1',
      },
    } as Log)
    expectNoLeak(out)
    expect(out.attributes?.area).toBe('auth')
    expect(out.attributes?.['sentry.release']).toBe('v1.10.1')
  })

  it('redacts sensitive keys and values in span data and descriptions', () => {
    const span = {
      span_id: 'b'.repeat(16),
      trace_id: 'a'.repeat(32),
      start_timestamp: 1,
      description: `POST /token Authorization: Bearer ${BEARER}`,
      op: 'auth.exchange',
      data: { access_token: ACCESS_TOKEN, 'enduser.email': EMAIL, body: json, 'http.response.status_code': 400 },
    } as SpanJSON
    const out = scrubSentrySpan(span)
    expectNoLeak(out)
    expect(out.op).toBe('auth.exchange')
    expect(out.span_id).toBe('b'.repeat(16))
    expect(out.data?.['http.response.status_code']).toBe(400)
    expectNoLeak(scrubSentryEvent({ type: 'transaction', spans: [span] } as Event))
  })

  it('walks the exception cause chain values', () => {
    const out = scrubSentryEvent({
      exception: {
        values: [
          { type: 'Error', value: `cause access_token=${ACCESS_TOKEN} email=${EMAIL}` },
          { type: 'Error', value: `refresh failed ${JSON.stringify({ refresh_token: REFRESH_TOKEN })}` },
        ],
      },
    })
    expectNoLeak(out)
  })
})

describe('fields that are not sensitive', () => {
  it('keeps error codes, SQLSTATEs and status words under code-like keys', () => {
    const text = JSON.stringify({ code: '23505', constraint: 'groups_pkey', error_code: 'flow_state_not_found' })
    const out = scrubSentryLog({ level: 'error', message: `db ${text} node code=ECONNRESET state=pending` } as Log)
    expect(out.message).toContain('"code":"23505"')
    expect(out.message).toContain('"constraint":"groups_pkey"')
    expect(out.message).toContain('"error_code":"flow_state_not_found"')
    expect(out.message).toContain('code=ECONNRESET')
    expect(out.message).toContain('state=pending')
  })

  it('keeps prefixed error codes and small status numbers under code-like keys', () => {
    const out = scrubSentryLog({ level: 'error', message: 'rpc {"code":"PGRST116"} status code=404' } as Log)
    expect(out.message).toBe('rpc {"code":"PGRST116"} status code=404')
    expect(scrubSentryEvent({ extra: { code: 42, state: 'pending' } }).extra).toEqual({ code: 42, state: 'pending' })
  })

  it('masks code-like values that do not look like a named error code', () => {
    const out = scrubSentryLog({
      level: 'error',
      message: 'a code=4f2a9c1e7b and b code=123456 and c state=FakeState0007Mixed',
    } as Log)
    expect(out.message).toBe('a code=[Filtered] and b code=[Filtered] and c state=[Filtered]')
    expect(scrubSentryEvent({ extra: { code: 123456 } }).extra).toEqual({ code: '[Filtered]' })
  })

  it('keeps the length-cap marker on long text', () => {
    const message = `${JSON.stringify(payload)} {"access_token":"${ACCESS_TOKEN}${'a'.repeat(100_000)}`
    const out = scrubSentryLog({ level: 'error', message } as Log)
    expect(out.message?.endsWith(' [Filtered: too long]')).toBe(true)
    expectNoLeak(out)
  })

  it('keeps a UUID that is a route path segment but masks one in prose', () => {
    const out = scrubSentryBreadcrumb({ category: 'console', message: `GET /outings/${USER_ID} for ${USER_ID}` })
    expect(out.message).toBe(`GET /outings/${USER_ID} for [Filtered]`)
    const span = scrubSentrySpan({
      description: `GET /outings/${USER_ID}`,
      span_id: 'b'.repeat(16),
      trace_id: 'a'.repeat(32),
      start_timestamp: 0,
    } as SpanJSON)
    expect(span.description).toBe(`GET /outings/${USER_ID}`)
  })

  it('keeps event, trace and span identifiers', () => {
    const out = scrubSentryEvent({
      event_id: 'c'.repeat(32),
      release: 'futari@1.10.1',
      contexts: { trace: { trace_id: 'a'.repeat(32), span_id: 'b'.repeat(16) } },
      tags: { ...OBSERVABILITY_TAGS },
      extra: { status: 400 },
    })
    expect(out.event_id).toBe('c'.repeat(32))
    expect(out.release).toBe('futari@1.10.1')
    expect(out.tags).toEqual(OBSERVABILITY_TAGS)
    expect(out.extra).toEqual({ status: 400 })
  })
})

describe('fail-closed fallback', () => {
  function throwing<T extends object>(base: T, key: string): T {
    return Object.defineProperty({ ...base }, key, {
      enumerable: true,
      get() {
        throw new Error('getter')
      },
    })
  }

  it('reduces an event that cannot be walked, without its sensitive values', () => {
    const event = throwing({ message: json, extra: { auth: payload }, tags: { ...OBSERVABILITY_TAGS } }, 'exception')
    const out = scrubSentryEvent(event as Event)
    expectNoLeak(out)
    expect(out.tags).toEqual({ scrub_failed: 'true' })
  })

  it('reduces a log or breadcrumb that cannot be walked', () => {
    const log = throwing({ level: 'error', message: json, attributes: { access_token: ACCESS_TOKEN } }, 'severityNumber')
    expectNoLeak(scrubSentryLog(log as unknown as Log))
    const crumb = throwing({ category: 'auth', message: json, data: { access_token: ACCESS_TOKEN } }, 'type')
    expectNoLeak(scrubSentryBreadcrumb(crumb as Breadcrumb))
  })
})

describe('release-health sessions in envelopes', () => {
  const IP = '203.0.113.9'

  function session(did: string): Record<string, unknown> {
    return {
      sid: 'abcdef0123456789abcdef0123456789',
      init: true,
      started: '2026-01-01T00:00:00.000Z',
      timestamp: '2026-01-01T00:00:01.000Z',
      status: 'ok',
      errors: 1,
      did,
      duration: 1,
      attrs: { release: 'test-release', environment: 'production', ip_address: IP, user_agent: 'UA' },
    }
  }

  it.each([['id', USER_ID], ['email', EMAIL], ['username', USERNAME]])(
    'removes the user identity (%s) and IP address from a session item',
    (_name, did) => {
      const item = [{ type: 'session' }, session(did)]
      const envelope = [{ sent_at: '2026-01-01T00:00:01.000Z' }, [item]]
      scrubSentryEnvelope(envelope)
      expect(envelope[1]).toEqual([[{ type: 'session' }, {
        sid: 'abcdef0123456789abcdef0123456789',
        init: true,
        started: '2026-01-01T00:00:00.000Z',
        timestamp: '2026-01-01T00:00:01.000Z',
        status: 'ok',
        errors: 1,
        duration: 1,
        attrs: { release: 'test-release', environment: 'production', user_agent: 'UA' },
      }]])
      expectNoLeak(envelope)
    },
  )

  it('removes the IP address from aggregated sessions and keeps the counts', () => {
    const aggregates = [{ started: '2026-01-01T00:00:00.000Z', exited: 3, errored: 1 }]
    const envelope = [{}, [[{ type: 'sessions' }, { attrs: { release: 'test-release', ip_address: IP }, aggregates }]]]
    scrubSentryEnvelope(envelope)
    expect(envelope[1]).toEqual([[{ type: 'sessions' }, { attrs: { release: 'test-release' }, aggregates }]])
  })

  it('leaves other item types to their own hooks', () => {
    const event = { event_id: 'e1', user: { id: USER_ID }, did: USER_ID }
    const log = { items: [{ body: 'x', attributes: { did: USER_ID } }] }
    const envelope = [{}, [[{ type: 'event' }, event], [{ type: 'log' }, log]]]
    const before = JSON.stringify(envelope)
    scrubSentryEnvelope(envelope)
    expect(JSON.stringify(envelope)).toBe(before)
  })

  it('drops a session item that cannot be checked and keeps the rest', () => {
    const event = [{ type: 'event' }, { event_id: 'e1' }]
    const envelope = [{}, [
      [{ type: 'session' }, `{"did":"${USER_ID}"}`],
      [{ type: 'session' }, { did: USER_ID, attrs: `ip_address=${IP}` }],
      event,
    ]]
    scrubSentryEnvelope(envelope)
    expect(envelope[1]).toEqual([event])
  })

  it('drops session items whose fields cannot be removed', () => {
    const frozen = Object.freeze(session(USER_ID))
    const event = [{ type: 'event' }, { event_id: 'e1' }]
    const envelope = [{}, [[{ type: 'session' }, frozen], event]]
    expect(() => scrubSentryEnvelope(envelope)).not.toThrow()
    expect(envelope[1]).toEqual([event])
  })

  it('never throws on malformed envelopes', () => {
    for (const envelope of [undefined, null, 'x', [], [{}], [{}, 'items'], [{}, [null, 1, [], [null, {}]]]]) {
      expect(() => scrubSentryEnvelope(envelope)).not.toThrow()
    }
  })

  it('registers the scrub on the client beforeEnvelope hook', () => {
    const on = vi.fn()
    const integration = sentryScrubIntegration()
    integration.setup({ on } as unknown as Parameters<typeof integration.setup>[0])
    expect(on).toHaveBeenCalledWith('beforeEnvelope', scrubSentryEnvelope)
  })
})
