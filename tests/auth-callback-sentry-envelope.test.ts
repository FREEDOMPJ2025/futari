// @vitest-environment node
import { readFileSync } from 'node:fs'
import * as Sentry from '@sentry/node'
import { expect, it } from 'vitest'
import { scrubSentryBreadcrumb, scrubSentryEvent } from '@/lib/observability/sentryScrub'
import { startSentryHarness } from './_helpers/sentryHarness'

const sentinels = {
  code: 'fake-oauth-code',
  code_verifier: 'fake-verifier',
  cookie: 'fake-cookie',
  email: 'fake@example.test',
  token: 'fake-token',
  user_id: 'fake-user-id',
}

const query = Object.entries(sentinels).map(([key, value]) => `${key}=${value}`).join('&')
const url = `https://example.test/auth/callback?${query}`

function leakedSentinels(payload: string) {
  return Object.values(sentinels).filter(sentinel => payload.includes(sentinel))
}

it.each(['web_oauth', 'ios_browser', 'android_native'])(
  'preserves callback tags and scrubs the event and envelope for %s',
  async (entry) => {
    const tags = {
      area: 'auth',
      op: 'exchange_code',
      error_code: 'flow_state_not_found',
      entry,
      route: '/auth/callback',
    }
    const breadcrumb = { category: 'fetch', data: { url } }
    // extra is only what the route sets. The scrubber does not walk arbitrary
    // extra keys; putting sentinels there would be a route bug, covered by
    // tests/auth-callback-failure.test.ts. request and breadcrumb are the
    // SDK side doors this event must still survive.
    const event = {
      message: 'exchangeCodeForSession failed: AuthApiError',
      tags,
      request: {
        url,
        query_string: query,
        cookies: { session: sentinels.cookie },
        headers: { cookie: sentinels.cookie, authorization: sentinels.token },
      },
      extra: { status: 400 },
    }

    const scrubbed = scrubSentryEvent({ ...event, breadcrumbs: [scrubSentryBreadcrumb(breadcrumb)] })
    expect(scrubbed.tags).toEqual(tags)

    const harness = startSentryHarness()
    try {
      Sentry.withScope(() => {
        Sentry.addBreadcrumb(breadcrumb)
        Sentry.captureEvent(event)
      })

      const envelopes = await harness.drain()
      const eventEnvelope = envelopes.find(envelope => envelope.includes('"type":"event"'))
      expect(eventEnvelope).toBeDefined()
      const payload = JSON.parse(eventEnvelope!.split('\n')[2])
      expect(payload.tags).toEqual(tags)
      expect(payload.tags.route).toBe('/auth/callback')
      expect(payload.tags.route).not.toContain('?')
      expect(payload.extra).toEqual({ status: 400 })
      expect(payload.tags).not.toHaveProperty('platform')
      expect.soft(leakedSentinels(JSON.stringify(scrubbed))).toEqual([])
      expect.soft(leakedSentinels(envelopes.join('\n'))).toEqual([])
    } finally {
      await harness.close()
    }
  },
)

it('leaves Sentry release selection to the SDK', () => {
  const config = readFileSync('sentry.server.config.ts', 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')

  expect(config).not.toMatch(/(?:\brelease\b|['"]release['"])\s*(?:[:,}])/)
})
