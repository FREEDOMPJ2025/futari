/**
 * #1982 — de-identified placeholder values for the Sentry redaction tests.
 *
 * Every value here is fake. Each secret-like value contains `fake` (any
 * case) or is listed in `EXTRA_SENTINELS`, so `findLeaks` can tell whether
 * any part of one reached a payload — including a prefix of it.
 */

export const ACCESS_TOKEN = 'FAKE_ACCESS_TOKEN_0001'
export const REFRESH_TOKEN = 'FAKE_REFRESH_TOKEN_0002'
export const PROVIDER_TOKEN = 'FAKE_PROVIDER_TOKEN_0003'
export const EMAIL = 'user@example.invalid'
export const USER_ID = '00000000-0000-4000-8000-000000000000'
/** Two OAuth code shapes: a UUID and an opaque mixed-case string. */
export const OAUTH_CODE_UUID = '11111111-2222-4333-8444-555555555555'
export const OAUTH_CODE = 'FakeAuthCode0005Xyz'
export const CODE_VERIFIER = 'FakeCodeVerifier0006abcdefghijklmnopqrstuvwxyz'
export const OAUTH_STATE = 'FakeOAuthState0010Xyz'
export const BEARER = 'FakeBearerValue0008'
export const PASSWORD = 'FakePassword0009'
export const COOKIE_CHUNK = 'FakeCookieChunk0011'
export const USERNAME = 'FakeUserName0012'

function base64url(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}

const JWT_HEADER = base64url({ alg: 'none', typ: 'JWT' })
const JWT_PAYLOAD = base64url({ sub: USER_ID, email: EMAIL, role: 'authenticated' })
export const JWT = `${JWT_HEADER}.${JWT_PAYLOAD}.FakeSignature0004`

/** A structured auth payload: tokens, expiry and a nested user record. */
export function authPayload(): Record<string, unknown> {
  return {
    access_token: ACCESS_TOKEN,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: 1_700_000_000,
    refresh_token: REFRESH_TOKEN,
    provider_token: PROVIDER_TOKEN,
    user: {
      id: USER_ID,
      aud: 'authenticated',
      email: EMAIL,
      app_metadata: { provider: 'google', providers: ['google'] },
      user_metadata: { email: EMAIL, sub: USER_ID },
    },
  }
}

/** `base64-<base64url JSON>` cookie value shape, built from the payload. */
export const ENCODED_PAYLOAD = `base64-${base64url(authPayload())}`

/** Cookie header text with chunked auth cookie names and an unrelated cookie. */
export const COOKIE_TEXT =
  `sb-demo-auth-token.0=${ENCODED_PAYLOAD}; sb-demo-auth-token.1=${COOKIE_CHUNK}; theme=dark`

/** Values that do not themselves contain `fake`. */
export const EXTRA_SENTINELS = [
  EMAIL,
  'example.invalid',
  USER_ID,
  OAUTH_CODE_UUID,
  JWT_PAYLOAD,
  JWT_PAYLOAD.slice(0, 24),
  ENCODED_PAYLOAD.slice(0, 40),
  ENCODED_PAYLOAD.slice(7, 47),
]

/** Every sentinel (or `fake…` fragment) found in `payload`. */
export function findLeaks(payload: string): string[] {
  const leaks = EXTRA_SENTINELS.filter(s => payload.includes(s))
  const fake = payload.match(/fake[A-Za-z0-9_]*/gi) ?? []
  return [...leaks, ...fake]
}

/**
 * Observability tags the app sets on its own events. They must reach Sentry
 * unchanged.
 */
export const OBSERVABILITY_TAGS = {
  area: 'auth',
  op: 'exchange_code',
  error_code: 'flow_state_not_found',
  entry: 'web_oauth',
  route: '/auth/callback',
  platform: 'ios_native',
  provider: 'google',
  digest: '1234567890',
} as const
