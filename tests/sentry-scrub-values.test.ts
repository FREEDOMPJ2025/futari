// @vitest-environment node
/**
 * #1982 — values that reach Sentry in less common shapes: objects with
 * `toJSON`, key/value pairs, labels and values passed as separate arguments,
 * percent-encoded text, and event fields outside the message. Every value is
 * a placeholder.
 */
import { describe, expect, it } from 'vitest'
import type { Breadcrumb, Event, Log } from '@sentry/nextjs'
import {
  scrubSentryBreadcrumb,
  scrubSentryEnvelope,
  scrubSentryEvent,
  scrubSentryLog,
  scrubSentrySpan,
} from '@/lib/observability/sentryScrub'
import { isSensitiveKey, scrubSensitiveText } from '@/lib/observability/sentrySensitive'
import { EMAIL } from './_helpers/sentrySensitiveFixtures'

type SpanJSON = Parameters<typeof scrubSentrySpan>[0]

const V = 'FakeValue0001abcdefghij'
const F = '[Filtered]'
const PAGE = `https://futari.example/cb?code=${V}#access_token=${V}`

function expectClean(value: unknown): void {
  expect(JSON.stringify(value)).not.toMatch(/fake|example\.invalid/i)
}

const args = (...list: unknown[]) =>
  scrubSentryBreadcrumb({ category: 'console', data: { arguments: list } } as Breadcrumb).data?.arguments as unknown[]
const extra = (value: unknown) => scrubSentryEvent({ extra: { value } }).extra?.value
const logParams = (template: string, ...list: unknown[]) => {
  const attributes: Record<string, unknown> = { 'sentry.message.template': template }
  list.forEach((item, i) => { attributes[`sentry.message.parameter.${i}`] = item })
  const out = scrubSentryLog({ level: 'error', message: 'x', attributes } as Log).attributes ?? {}
  return list.map((_, i) => out[`sentry.message.parameter.${i}`])
}

describe('objects with toJSON', () => {
  it('cleans a URL object wherever a value is walked', () => {
    const url = new URL(PAGE)
    for (const out of [args('x', url), extra(url), extra({ nested: [url] }), logParams('x {}', url)]) {
      expectClean(out)
      expect(JSON.stringify(out)).toContain('https://futari.example/cb?code=<masked>')
    }
  })

  it('cleans the object toJSON returns, once', () => {
    let calls = 0
    const value = { toJSON() { calls++; return { password: V, status: 5, at: { toJSON: () => ({ token: V }) } } } }
    expect(extra(value)).toEqual({ password: F, status: 5, at: { token: F } })
    expect(calls).toBe(1)
  })

  it('handles a toJSON that returns its own object, throws or never ends', () => {
    const self: Record<string, unknown> = { password: V }
    self.toJSON = () => self
    expectClean(extra(self))
    expect(extra({ toJSON() { throw new Error(V) } })).toBe(F)
    const endless = (): unknown => ({ toJSON: endless, note: V.length })
    expectClean(extra(endless()))
    expectClean(extra({ toJSON: () => Array.from({ length: 5_000 }, () => ({ password: V })) }))
  })

  it('keeps dates as they are', () => {
    const date = new Date(0)
    expect(args('at', date)[1]).toBe(date)
  })
})

describe('key/value pairs and separate labels', () => {
  it('cleans pairs in values and in JSON text', () => {
    const pairs = [['code_verifier', V], ['status', '500'], ['cookies', { a: V }], ['code', '23505']]
    const clean = [['code_verifier', F], ['status', '500'], ['cookies', F], ['code', '23505']]
    expect(extra(pairs)).toEqual(clean)
    expect(args('x', pairs)[1]).toEqual(clean)
    expect(scrubSentryLog({ level: 'error', message: `x ${JSON.stringify(pairs)}` } as Log).message).toBe(`x ${JSON.stringify(clean)}`)
  })

  it('cleans the item after a header name in a flat list', () => {
    expect(extra(['Host', 'futari.example', 'Cookie', V, 'Accept', '*/*']))
      .toEqual(['Host', 'futari.example', 'Cookie', F, 'Accept', '*/*'])
  })

  it('cleans a console argument whose label is the argument before it', () => {
    expect(args('cookie:', V)).toEqual(['cookie:', F])
    expect(args('request failed, token =', V, 'status:', 500)).toEqual(['request failed, token =', F, 'status:', 500])
    expect(args('Cookie:', { a: V }, V)).toEqual(['Cookie:', F, F])
    expect(args('cookie: %s', V)).toEqual([`cookie: ${F}`, F])
    expect(args('code:', '23505')).toEqual(['code:', '23505'])
    expect(args('status:', 'ok', 'next')).toEqual(['status:', 'ok', 'next'])
  })

  it('cleans a list argument in the joined breadcrumb message too', () => {
    const list = [['code_verifier', V], ['cookies', { a: 1 }]]
    const out = scrubSentryBreadcrumb({
      category: 'console', message: `pairs ${String(list)} end`, data: { arguments: ['pairs', list, 'end'] },
    })
    expectClean(out)
    expect(out.message).toBe(`pairs code_verifier,${F},cookies,${F} end`)
    const mixed = [{ token: V }, 'x']
    expect(scrubSentryBreadcrumb({ message: `m ${String(mixed)}`, data: { arguments: ['m', mixed] } }).message).toBe(`m ${F}`)
  })

  it('cleans log parameters by the label in their template', () => {
    expect(logParams('cookie: {}', V)).toEqual([F])
    expect(logParams('cookie: {} {} {}', 'a', { b: V }, V)).toEqual([F, F, F])
    expect(logParams('user %s token=%s status=%s', 'a', V, 500)).toEqual(['a', F, 500])
    expect(logParams('code: {} {}', '23505', 'x')).toEqual(['23505', 'x'])
    expect(logParams('debug {} {}', 'token:', V)).toEqual(['token:', F])
  })

  it('cleans logentry parameters by the label in their message', () => {
    const out = scrubSentryEvent({ logentry: { message: 'cookie: %s', params: [V] } })
    expect(out.logentry?.params).toEqual([F])
  })
})

describe('percent-encoded text', () => {
  const encode = (text: string, times: number): string => times === 0 ? text : encode(encodeURIComponent(text), times - 1)

  it.each([1, 2, 3])('replaces an encoded URL or assignment (encoded %i times)', times => {
    for (const text of [`/cb?code_verifier=${V}`, `/invite/${V}`, `/en/outing/${V}`, `access_token=${V}`, `https://a.example/x#${V}`, EMAIL]) {
      const encoded = encode(text, times)
      expectClean(scrubSentryLog({ level: 'error', message: `go to ${encoded} now` } as Log))
      expect(scrubSentryLog({ level: 'error', message: `go to ${encoded} now` } as Log).message).toBe(`go to ${F} now`)
    }
  })

  it('leaves other encoded text alone and accepts incomplete escapes', () => {
    for (const text of ['at 50%25 of %E5%AE%B6', '%2Finvite%2F%5Btoken%5D', '%2Frecords', '100% %2', '%zz%2']) {
      expect(scrubSentryLog({ level: 'error', message: text } as Log).message).toBe(text)
    }
    expectClean(scrubSentryLog({ level: 'error', message: `%2Finvite%2F${V}%` } as Log))
    expectClean(scrubSentryLog({ level: 'error', message: `%2Finvite%2F${V}%E5%A` } as Log))
  })

  it('stays linear', () => {
    for (const unit of ['%25', '%2F', '%', '%2Finvite%2F']) {
      const start = performance.now()
      scrubSentryLog({ level: 'error', message: JSON.stringify([unit.repeat(80_000)]) } as Log)
      expect(performance.now() - start).toBeLessThan(500)
    }
  })
})

describe('request query', () => {
  it('cleans emails and encoded values kept by the parameter allowlist', () => {
    for (const value of [EMAIL, encodeURIComponent(EMAIL), `access_token%3D${V}`, `%2Finvite%2F${V}`, `%252Finvite%252F${V}`]) {
      const out = scrubSentryEvent({
        request: { url: `https://futari.example/records?from=${value}&tab=all`, query_string: `from=${value}&tab=all` },
        contexts: { trace: { trace_id: 'a', span_id: 'b', data: { 'http.query': `?from=${value}&tab=all` } } },
      } as Event)
      expectClean(out)
      expect(out.request?.url).toBe(`https://futari.example/records?from=${F}&tab=all`)
      expect(out.request?.query_string).toBe(`from=${F}&tab=all`)
      expect(out.contexts?.trace?.data?.['http.query']).toBe(`?from=${F}&tab=all`)
      expect(scrubSentryEvent({ request: { query_string: [['from', value], ['tab', 'all']] } }).request?.query_string)
        .toEqual([['from', F], ['tab', 'all']])
      expect(scrubSentryEvent({ request: { query_string: { from: value, tab: 'all' } } }).request?.query_string)
        .toEqual({ from: F, tab: 'all' })
    }
  })
})

describe('event fields outside the message', () => {
  it('cleans fingerprint, exception type and mechanism data', () => {
    const out = scrubSentryEvent({
      fingerprint: ['{{ default }}', 'auth', `token=${V}`],
      exception: {
        values: [{ type: `Error token=${V}`, value: 'x', mechanism: { type: 'generic', handled: false, data: { access_token: V, handler: 'onclick' } } }],
      },
    })
    expect(out.fingerprint).toEqual(['{{ default }}', 'auth', `token=${F}`])
    expect(out.exception?.values?.[0]).toEqual({
      type: `Error token=${F}`,
      value: 'x',
      mechanism: { type: 'generic', handled: false, data: { access_token: F, handler: 'onclick' } },
    })
  })

  it('bounds the length of these fields', () => {
    const long = 'y'.repeat(300_000)
    const out = scrubSentryEvent({ fingerprint: [long], exception: { values: [{ type: long, value: 'x' }] } })
    expect(out.fingerprint?.[0].length).toBeLessThan(40_000)
    expect(out.exception?.values?.[0].type?.length).toBeLessThan(40_000)
  })

  it('cleans span link attributes', () => {
    const link = { trace_id: 'a'.repeat(32), span_id: 'b'.repeat(16), sampled: true, attributes: { access_token: V, 'url.full': PAGE, area: 'auth' } }
    const span = { span_id: 'c'.repeat(16), trace_id: 'a'.repeat(32), start_timestamp: 0, data: {}, links: [link] } as unknown as SpanJSON
    const expected = [{ ...link, attributes: { access_token: F, 'url.full': 'https://futari.example/cb?code=<masked>', area: 'auth' } }]
    expect(scrubSentrySpan(span).links).toEqual(expected)
    expect(scrubSentryEvent({ type: 'transaction', spans: [span] } as Event).spans?.[0].links).toEqual(expected)
  })
})

describe('trace header of an envelope', () => {
  it('cleans the transaction name for every item type, on a copy', () => {
    for (const type of ['event', 'transaction', 'span', 'check_in', 'session']) {
      const trace = Object.freeze({ trace_id: 'a', public_key: 'k', transaction: `GET /invite/${V}` })
      const envelope = [{ sent_at: 'now', trace }, [[{ type }, {}]]]
      scrubSentryEnvelope(envelope)
      expect(envelope[0]).toEqual({ sent_at: 'now', trace: { trace_id: 'a', public_key: 'k', transaction: 'GET /invite/:token' } })
      expect(trace.transaction).toContain(V)
    }
  })

  it('leaves a clean name and a header without a trace alone', () => {
    const envelope = [{ trace: { transaction: 'GET /records' } }, []]
    scrubSentryEnvelope(envelope)
    expect(envelope).toEqual([{ trace: { transaction: 'GET /records' } }, []])
    const bare = [{ sent_at: 'now' }, []]
    scrubSentryEnvelope(bare)
    expect(bare).toEqual([{ sent_at: 'now' }, []])
  })

  it('removes a name that cannot be cleaned', () => {
    const trace = Object.defineProperty({ trace_id: 'a' }, 'transaction', { enumerable: true, get() { throw new Error(V) } })
    for (const header of [{ trace }, { trace: { trace_id: 'a', transaction: { toString: () => V, name: V } } }]) {
      const envelope: unknown[] = [header, []]
      expect(() => scrubSentryEnvelope(envelope)).not.toThrow()
      expectClean(envelope)
    }
  })
})

describe('sensitive names and values', () => {
  it.each([
    'token_hash', 'session_tokens', 'user.displayName', 'displayName', 'ip_address', 'x-forwarded-for', 'verificationCode', 'verification_code',
  ])('treats %s as sensitive', key => {
    expect(isSensitiveKey(key)).toBe(true)
    expectClean(scrubSentryEvent({ extra: { [key]: V }, contexts: { c: { [key]: V } } }))
    expectClean(scrubSentryLog({ level: 'error', message: `x ${key}=${V}` } as Log))
  })

  it.each(['max_tokens', 'tokens', 'total_tokens', 'token_type', 'tokens_used'])('keeps the count under %s', key => {
    expect(scrubSentryEvent({ extra: { [key]: 512 } }).extra).toEqual({ [key]: 512 })
    expect(scrubSensitiveText(`${key}=512`)).toBe(`${key}=512`)
  })

  it('masks an email followed by a version-like tail', () => {
    for (const tail of ['-v1', '1', '-1.2.3', '_x']) {
      expect(scrubSensitiveText(`for ${EMAIL}${tail}`)).not.toContain(EMAIL)
    }
  })

  it('masks emails written without anything between them', () => {
    expect(scrubSensitiveText(`for ${EMAIL}1${EMAIL}2${EMAIL} end`)).toBe(`for ${F} end`)
  })

  it('keeps a route parameter name but not a value in brackets', () => {
    const log = (message: string) => scrubSentryLog({ level: 'error', message } as Log).message
    for (const route of ['/invite/[token]', '/outing/[...rest]', '/outing/[[...rest]]']) expect(log(`GET ${route}`)).toBe(`GET ${route}`)
    expectClean(log(`GET /invite/[${V},x=1]`))
    expectClean(log(`GET /invite/[${V},cookie=a]`))
  })
})
