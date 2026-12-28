import { describe, it, expect, vi, beforeEach } from 'vitest'

// Failure branches of /auth/callback used to redirect silently (#973): no
// analytics, no Sentry, and /sign-in never read the ?error it was handed. These
// tests pin the new signals AND guard the success path — a mistake here breaks
// every sign-in, so the happy path is asserted alongside the failures.

interface ExchangeResult {
  error: { name: string; status?: number; code?: unknown } | null
  data: {
    user: {
      id: string
      created_at?: string
      user_metadata?: Record<string, unknown>
      app_metadata?: Record<string, unknown>
    } | null
  }
}

// vi.mock factories are hoisted above module-scope consts, so the spies have to
// be created inside vi.hoisted() to exist by the time the factories run.
const h = vi.hoisted(() => {
  const state: { exchange: unknown } = { exchange: { error: null, data: { user: null } } }
  return {
    state,
    exchangeCodeForSession: vi.fn(async (_code: string) => state.exchange),
    // Mirror captureServer's real arity — a zero-param vi.fn types
    // `mock.calls` as the empty tuple, so the [0]/[1]/[2] readers below
    // would not typecheck.
    captureServer: vi.fn(
      async (
        _distinctId: string,
        _event: string,
        _properties?: Record<string, unknown>,
        _setOnce?: Record<string, unknown>,
      ) => {},
    ),
    aliasServer: vi.fn(async (_distinctId: string, _anonId: string) => {}),
    captureException: vi.fn(),
  }
})

const state = h.state as { exchange: ExchangeResult }
const { captureServer, captureException } = h

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({ auth: { exchangeCodeForSession: h.exchangeCodeForSession } })),
}))

vi.mock('@/lib/analytics/server', () => ({
  captureServer: h.captureServer,
  aliasServer: h.aliasServer,
}))

vi.mock('@sentry/nextjs', () => ({ captureException: h.captureException }))

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: () => undefined })),
}))

vi.mock('@/lib/i18n/server-redirect', () => ({
  localizedSignInPath: vi.fn(async (suffix: string) => `/sign-in${suffix}`),
}))

vi.mock('@/lib/db/client', () => ({
  db: { update: () => ({ set: () => ({ where: async () => {} }) }) },
}))

import { GET } from '@/app/auth/callback/route'

const ORIGIN = 'https://futari.southern-light.dev'
/** The shape posthog-js gives an anonymous distinct_id (UUIDv7). */
const ANON_ID = '01a2b3c4-d5e6-7f80-9a1b-2c3d4e5f6071'
const call = (query: string) => GET(new Request(`${ORIGIN}/auth/callback${query}`))

/** The properties object handed to the Nth captureServer call. */
const propsOf = (n = 0) => captureServer.mock.calls[n]?.[2] as Record<string, unknown> | undefined
const eventOf = (n = 0) => captureServer.mock.calls[n]?.[1] as string | undefined
const idOf = (n = 0) => captureServer.mock.calls[n]?.[0] as string | undefined

beforeEach(() => {
  vi.clearAllMocks()
  state.exchange = { error: null, data: { user: null } }
})

describe('/auth/callback — missing code', () => {
  it('records sign_in_failed and still redirects to sign-in', async () => {
    const res = await call('')

    expect(eventOf()).toBe('sign_in_failed')
    expect(propsOf()).toMatchObject({ reason: 'missing_code' })
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/sign-in?error=auth_failed')
  })

  it('attributes the failure to the pre-auth anonymous id when present', async () => {
    await call(`?aid=${ANON_ID}`)

    expect(idOf()).toBe(ANON_ID)
    expect(propsOf()).toMatchObject({ had_anon_id: true })
  })

  // #1990 — `aid` is a query param anyone can write, and it becomes the
  // event's distinct_id.
  it.each(['someone@example.com', 'mary_chen_private_note', `${ANON_ID}x`])(
    'treats an aid that is not a PostHog id as absent: %s',
    async (aid) => {
      await call(`?aid=${encodeURIComponent(aid)}`)

      expect(idOf()).toBe('anon:auth-callback-failure')
      expect(propsOf()).toMatchObject({ had_anon_id: false })
      expect(JSON.stringify(captureServer.mock.calls)).not.toContain(aid)
    },
  )

  it('still counts the failure when no anonymous id survived the OAuth hop', async () => {
    await call('')

    expect(idOf()).toBe('anon:auth-callback-failure')
    expect(propsOf()).toMatchObject({ had_anon_id: false })
  })

  it("forwards the provider's own error code instead of discarding it", async () => {
    await call('?error=access_denied&error_description=user+denied')

    expect(propsOf()).toMatchObject({
      reason: 'missing_code',
      oauth_error: 'access_denied',
      oauth_error_description: 'other',
    })
  })

  it('keeps absent error params null, as before', async () => {
    await call('')

    expect(propsOf()).toMatchObject({ oauth_error: null, oauth_error_description: null })
  })
})

// #1990 — an expired Apple client secret comes back as `server_error` with
// "Unable to exchange external code: <part of the code>". The failure must say
// which provider it was, and must keep that signal without the code itself.
describe('/auth/callback — provider and redaction on failures (#1990)', () => {
  const appleSecretExpired = (idp: string) =>
    `?next=%2Fdashboard&aid=anon-1${idp}&error=server_error&error_code=unexpected_failure` +
    '&error_description=Unable+to+exchange+external+code%3A+c1a2SECRETCODE'

  it.each(['apple', 'google'])('labels a missing-code failure provider=%s', async (idp) => {
    const res = await call(appleSecretExpired(`&idp=${idp}`))

    expect(propsOf()).toMatchObject({ path: 'web_oauth', provider: idp, oauth_error: 'server_error' })
    expect(res.headers.get('location')).toBe(`${ORIGIN}/sign-in?error=auth_failed`)
  })

  it('labels an exchange failure with the provider', async () => {
    state.exchange = { error: { name: 'AuthApiError', status: 400 }, data: { user: null } }
    await call('?code=abc123&idp=apple')

    expect(propsOf()).toMatchObject({ reason: 'exchange_error', path: 'web_oauth', provider: 'apple' })
  })

  it.each([
    ['missing', ''],
    ['empty', '&idp='],
    ['unknown', '&idp=facebook'],
    ['case variant', '&idp=Apple'],
    ['repeated', '&idp=apple&idp=apple'],
    ['personal data', '&idp=someone%40example.com'],
  ])('omits provider when idp is %s', async (_label, idp) => {
    await call(appleSecretExpired(idp))

    expect(eventOf()).toBe('sign_in_failed')
    expect(propsOf()).not.toHaveProperty('provider')
  })

  it('keeps the Apple-secret signal but drops the code fragment', async () => {
    await call(appleSecretExpired('&idp=apple'))

    expect(propsOf()).toMatchObject({
      oauth_error: 'server_error',
      oauth_error_description: 'Unable to exchange external code',
    })
    expect(JSON.stringify(captureServer.mock.calls)).not.toContain('c1a2')
  })

  it.each([
    'Multiple accounts with the same email address: someone@example.com',
    'token eyJhbGciOi.secret.value',
    'Prefix Unable to exchange external code: c1a2',
    'Unable to exchange external codeSECRET',
  ])('collapses any other description to a fixed label: %s', async (text) => {
    await call(`?error=server_error&error_description=${encodeURIComponent(text)}`)

    expect(propsOf()).toMatchObject({ oauth_error: 'server_error', oauth_error_description: 'other' })
    expect(JSON.stringify(captureServer.mock.calls)).not.toContain(text)
  })

  it.each([
    'someone@example.com',
    'c1a2b3c4d5',
    'free text',
    'x'.repeat(65),
    // Shaped exactly like an OAuth constant: only a closed list stops these.
    'mary_chen_private_note',
    'secret',
    'server_errors',
  ])(
    "collapses an error param that is not an OAuth error constant to 'other': %s",
    async (value) => {
      await call(`?error=${encodeURIComponent(value)}`)

      expect(propsOf()).toMatchObject({ oauth_error: 'other' })
      expect(JSON.stringify(captureServer.mock.calls)).not.toContain(value)
    },
  )

  it.each(['server_error', 'access_denied', 'temporarily_unavailable', 'invalid_request', 'user_cancelled_authorize'])(
    'keeps the known OAuth error %s verbatim',
    async (value) => {
      await call(`?error=${value}`)

      expect(propsOf()).toMatchObject({ oauth_error: value })
    },
  )

  it('never steers a successful sign-in, nor relabels it', async () => {
    state.exchange = {
      error: null,
      data: { user: { id: 'user-1', created_at: new Date(0).toISOString(), app_metadata: { provider: 'google' } } },
    }
    const res = await call('?code=abc123&next=%2Frecords&idp=apple')

    expect(res.headers.get('location')).toBe(`${ORIGIN}/records`)
    expect(h.exchangeCodeForSession).toHaveBeenCalledWith('abc123')
    expect(propsOf()).toMatchObject({ provider: 'google' })
  })
})

describe('/auth/callback — exchange failure', () => {
  beforeEach(() => {
    state.exchange = { error: { name: 'AuthApiError', status: 401 }, data: { user: null } }
  })

  it('records sign_in_failed with the classification and redirects to sign-in', async () => {
    const res = await call('?code=abc123')

    expect(eventOf()).toBe('sign_in_failed')
    expect(propsOf()).toMatchObject({ reason: 'exchange_error', error_name: 'AuthApiError' })
    expect(res.headers.get('location')).toContain('/sign-in?error=auth_failed')
  })

  it('reports to Sentry', async () => {
    await call('?code=abc123')

    expect(captureException).toHaveBeenCalledOnce()
  })

  it('never leaks the one-time auth code into the Sentry payload', async () => {
    await call('?code=super-secret-code')

    const serialized = JSON.stringify(captureException.mock.calls)
    expect(serialized).not.toContain('super-secret-code')
  })

  // #1768: the Supabase error code says *why* the exchange failed. Matched
  // against a closed list (#1990); anything else collapses to 'other'. The tag
  // key is error_code, never `code` (the secret OAuth query param of this route).
  const tagsOf = () =>
    (captureException.mock.calls[0]?.[1] as { tags?: Record<string, unknown> } | undefined)?.tags

  it.each(['flow_state_not_found', 'pkce_code_verifier_not_found'])(
    'keeps the Supabase error code %s in both Sentry and PostHog',
    async (code) => {
      state.exchange = { error: { name: 'AuthApiError', status: 400, code }, data: { user: null } }
      await call('?code=abc123')

      expect(tagsOf()).toMatchObject({ area: 'auth', op: 'exchange_code', error_code: code })
      expect(tagsOf()).not.toHaveProperty('code')
      expect(propsOf()).toMatchObject({ reason: 'exchange_error', error_code: code })
      expect(propsOf()).not.toHaveProperty('code')
    },
  )

  it.each(['super-secret-code with spaces', 'FLOW_STATE_NOT_FOUND', 'x'.repeat(65), 'mary_chen_private_note'])(
    "collapses an unknown code to 'other' without leaking it: %s",
    async (code) => {
      state.exchange = { error: { name: 'AuthApiError', status: 400, code }, data: { user: null } }
      await call('?code=abc123')

      expect(tagsOf()).toMatchObject({ error_code: 'other' })
      expect(propsOf()).toMatchObject({ error_code: 'other' })
      expect(JSON.stringify(captureException.mock.calls)).not.toContain(code)
      expect(JSON.stringify(captureServer.mock.calls)).not.toContain(code)
    },
  )

  it('sends neither an unknown error name nor an implausible status', async () => {
    state.exchange = { error: { name: 'MaryChenPrivateNote', status: 886912345678 }, data: { user: null } }
    await call('?code=abc123')

    expect(propsOf()).toMatchObject({ error_name: 'other', error_status: null })
    const [sent, ctx] = captureException.mock.calls[0] as [Error, unknown]
    expect(sent.message).toBe('exchangeCodeForSession failed: other')
    expect(ctx).toMatchObject({ extra: { status: null } })
  })

  it("collapses a non-string code to 'other'", async () => {
    state.exchange = { error: { name: 'AuthApiError', status: 400, code: 42 }, data: { user: null } }
    await call('?code=abc123')

    expect(tagsOf()).toMatchObject({ error_code: 'other' })
  })

  it("records 'none' when Supabase gives no code", async () => {
    await call('?code=abc123')

    expect(tagsOf()).toMatchObject({ error_code: 'none' })
    expect(propsOf()).toMatchObject({ error_code: 'none' })
  })
})

describe('/auth/callback — success path is untouched', () => {
  beforeEach(() => {
    state.exchange = {
      error: null,
      data: { user: { id: 'user-1', created_at: new Date(0).toISOString() } },
    }
  })

  it('redirects to next and fires the conversion event, not a failure', async () => {
    const res = await call('?code=abc123&next=/dashboard')

    expect(eventOf()).toBe('signed_in')
    expect(idOf()).toBe('user-1')
    expect(res.headers.get('location')).toBe(`${ORIGIN}/dashboard`)
    expect(captureException).not.toHaveBeenCalled()
  })

  it('refuses an off-site next target', async () => {
    const res = await call('?code=abc123&next=//evil.example.com')

    expect(res.headers.get('location')).toBe(`${ORIGIN}/dashboard`)
  })

  // #1275: next 改走 safeSameOriginUrl。舊的 `startsWith('/') && !startsWith('//')`
  // 放過 `/\evil.com`（瀏覽器把 `\` 當 `/`）。每一項的 Location 必須「完全等於」
  // 同源 /dashboard——只檢查 contains 會漏掉 userinfo 形式的 `origin@evil.com`。
  it.each([
    ['/\\evil.com', '/\\evil.com'],
    ['/%5Cevil.com', '/%5Cevil.com'],
    ['%2F%2Fevil.com', '%2F%2Fevil.com'],
    ['/%09/evil.com', '/%09/evil.com'],
    ['/%0A/evil.com', '/%0A/evil.com'],
    ['@evil.com', '%40evil.com'],
    ['https://evil.com', 'https%3A%2F%2Fevil.com'],
    ['javascript:alert(1)', 'javascript%3Aalert(1)'],
  ])('refuses next=%s → same-origin /dashboard', async (_label, encoded) => {
    const res = await call(`?code=abc123&next=${encoded}`)

    expect(res.headers.get('location')).toBe(`${ORIGIN}/dashboard`)
  })

  it.each([
    ['%2Frecords%3Fmonth%3D2026-09', `${ORIGIN}/records?month=2026-09`],
    ['/invite/abc', `${ORIGIN}/invite/abc`],
  ])('passes a same-origin next through: %s', async (encoded, expected) => {
    const res = await call(`?code=abc123&next=${encoded}`)

    expect(res.headers.get('location')).toBe(expected)
  })

  it('falls back to /dashboard when next is absent', async () => {
    const res = await call('?code=abc123')

    expect(res.headers.get('location')).toBe(`${ORIGIN}/dashboard`)
  })

  it('failure branches ignore next entirely', async () => {
    const res = await call('?next=/records')

    expect(res.headers.get('location')).toContain('/sign-in?error=auth_failed')
    expect(res.headers.get('location')).not.toContain('records')
  })

  // #998: every signed_in used to look alike, so the iOS-native path (which
  // bypasses this route entirely) was indistinguishable from web in the funnel.
  it('tags the conversion with the web OAuth path', async () => {
    await call('?code=abc123')

    expect(propsOf()).toMatchObject({ path: 'web_oauth' })
  })

  it("carries the account's provider when Supabase reports one", async () => {
    state.exchange = {
      error: null,
      data: {
        user: {
          id: 'user-1',
          created_at: new Date(0).toISOString(),
          app_metadata: { provider: 'google' },
        },
      },
    }

    await call('?code=abc123')

    expect(propsOf()).toMatchObject({ provider: 'google' })
  })

  it('omits provider rather than guessing when Supabase reports none', async () => {
    await call('?code=abc123')

    expect(propsOf()).not.toHaveProperty('provider')
  })
})

// #1769 — the shells' in-app browser OAuth tags the callback with `p`. Exact
// whitelist; a label only, so it may never move the redirect or the exchange.
describe('/auth/callback — platform path (#1769)', () => {
  beforeEach(() => {
    state.exchange = {
      error: null,
      data: { user: { id: 'user-1', created_at: new Date(0).toISOString() } },
    }
  })

  it.each(['android_native', 'ios_browser'])('labels the conversion path=%s', async (hint) => {
    await call(`?code=abc123&next=%2Fdashboard&aid=anon-1&p=${hint}`)

    expect(eventOf()).toBe('signed_in')
    expect(propsOf()).toMatchObject({ path: hint })
  })

  it('labels a first-time sign-up the same way', async () => {
    state.exchange = {
      error: null,
      data: { user: { id: 'user-1', created_at: new Date().toISOString() } },
    }
    await call('?code=abc123&p=android_native')

    expect(eventOf()).toBe('signed_up')
    expect(propsOf()).toMatchObject({ path: 'android_native' })
  })

  it.each([
    ['missing', ''],
    ['empty', '&p='],
    ['unknown', '&p=web'],
    ['ios_native (only the native Apple sheet reports it)', '&p=ios_native'],
    ['case variant', '&p=Android_Native'],
    ['repeated', '&p=android_native&p=android_native'],
    ['conflicting', '&p=android_native&p=ios_browser'],
    ['oversized', `&p=${'android_native'.repeat(1000)}`],
    ['URL-shaped', '&p=%2F%2Fevil.example.com'],
  ])('falls back to web_oauth when p is %s', async (_label, query) => {
    await call(`?code=abc123${query}`)

    expect(propsOf()).toMatchObject({ path: 'web_oauth' })
  })

  it.each(['android_native', 'ios_browser', 'ios_native', '%2F%2Fevil.example.com', 'android_native&p=x'])(
    'leaves the redirect target and the exchange untouched for p=%s',
    async (hint) => {
      const withHint = await call(`?code=abc123&next=%2Frecords&p=${hint}`)

      expect(withHint.headers.get('location')).toBe(`${ORIGIN}/records`)
      expect(h.exchangeCodeForSession).toHaveBeenCalledWith('abc123')
      // The route itself sets no cookie; the hint must not introduce one.
      expect(withHint.headers.get('set-cookie')).toBeNull()

      vi.clearAllMocks()
      const offSite = await call(`?code=abc123&next=//evil.example.com&p=${hint}`)
      expect(offSite.headers.get('location')).toBe(`${ORIGIN}/dashboard`)
    },
  )

  it('labels the missing-code failure with the path (F7)', async () => {
    const res = await call('?aid=anon-1&p=android_native&error=access_denied')

    expect(eventOf()).toBe('sign_in_failed')
    expect(propsOf()).toMatchObject({ reason: 'missing_code', path: 'android_native', oauth_error: 'access_denied' })
    expect(res.headers.get('location')).toContain('/sign-in?error=auth_failed')
  })

  it('labels the exchange failure with the path (F7)', async () => {
    state.exchange = { error: { name: 'AuthApiError', status: 400, code: 'flow_state_not_found' }, data: { user: null } }
    const res = await call('?code=abc123&p=ios_browser')

    expect(propsOf()).toMatchObject({ reason: 'exchange_error', path: 'ios_browser' })
    expect(res.headers.get('location')).toContain('/sign-in?error=auth_failed')
  })

  it('labels an untagged failure web_oauth', async () => {
    await call('')

    expect(propsOf()).toMatchObject({ reason: 'missing_code', path: 'web_oauth' })
  })
})
