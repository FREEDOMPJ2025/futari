import { createServerClient } from '@supabase/ssr'
import { isAuthApiError, isAuthSessionMissingError } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import {
  LOCALE_COOKIE,
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
} from './lib/i18n/locales-meta'
import {
  stripLocaleFromPath,
  isOutingPublicPath,
  isPublicLocalizedPath,
  localizedHref,
} from './lib/i18n/path'
import { isKnownProtectedPath } from './lib/auth/protectedPaths'
import { MIGRATE_SOURCES } from './lib/migrate/sources'
import { USE_CASE_SLUGS } from './lib/use-case/cases'

function copyAuthResponse(from: NextResponse, to: NextResponse): NextResponse {
  for (const cookie of from.cookies.getAll()) {
    to.cookies.set(cookie)
  }
  for (const name of ['cache-control', 'expires', 'pragma']) {
    const value = from.headers.get(name)
    if (value !== null) to.headers.set(name, value)
  }
  return to
}

// #1540 — getUser() failures that mean "this session cookie will never work
// again", as opposed to "Supabase could not answer right now". Only these make
// the proxy expire the auth cookie itself (on top of whatever auth-js removed).
// - AuthSessionMissingError: no session, or `session_not_found` (signed out
//   elsewhere / global sign-out). auth-js already removes the cookie here.
// - bad_jwt: the token is malformed, or signed by a key the project no longer
//   trusts. auth-js does NOT remove the cookie, so without this the browser
//   keeps it and the sign-in page bounces to /dashboard and back forever.
//   Trade-off: revoking a JWT signing key signs out everyone whose access token
//   it signed — never revoke a key before those tokens expire (~1 h, see
//   docs/superpowers/ops-runbook.md).
// Matched by auth-js's own `code`, never by HTTP status: a codeless 401/403 is
// an API-key incident, 429/5xx are outages — expiring cookies on those would
// sign out every user at once. Retryable fetch errors, AuthUnknownError and
// every other code fall through to "no explicit expiry".
const DEFINITIVE_REJECTION_CODES = new Set([
  'bad_jwt',
  'user_not_found',
  'session_expired',
  'user_banned',
])

function isDefinitiveRejection(error: unknown): boolean {
  if (isAuthSessionMissingError(error)) return true
  return isAuthApiError(error)
    && typeof error.code === 'string'
    && DEFINITIVE_REJECTION_CODES.has(error.code)
}

/**
 * The `@supabase/ssr` session cookie name: `sb-<ref>-auth-token`, split into
 * `.0`, `.1`, … when large — the same key supabase-js derives from the URL.
 * `sb-<ref>-auth-token-code-verifier` (an OAuth attempt in flight) does not
 * match and is never expired by the proxy.
 */
function isSessionCookieName(name: string, storageKey: string): boolean {
  return name === storageKey
    || (name.startsWith(`${storageKey}.`) && /^\d+$/.test(name.slice(storageKey.length + 1)))
}

function expireSessionCookies(request: NextRequest, response: NextResponse): void {
  let storageKey: string
  try {
    storageKey = `sb-${new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split('.')[0]}-auth-token`
  } catch {
    return
  }
  // request.cookies: what the browser sent (setAll() blanks removed ones but
  // keeps the names). response.cookies: anything auth-js just wrote, e.g.
  // chunks of a refreshed session.
  const names = new Set(
    [...request.cookies.getAll(), ...response.cookies.getAll()]
      .map(({ name }) => name)
      .filter((name) => isSessionCookieName(name, storageKey)),
  )
  for (const name of names) {
    // path / sameSite match @supabase/ssr's DEFAULT_COOKIE_OPTIONS, so the
    // removal hits the cookie the browser actually stored.
    response.cookies.set(name, '', { path: '/', maxAge: 0, sameSite: 'lax' })
  }
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const publicPath = stripLocaleFromPath(pathname)
  const isShare = isOutingPublicPath(pathname)

  // #1675: preserve legacy ?lang links without invoking Proxy on ordinary
  // marketing traffic. The matcher separately admits the session-aware shares.
  const legacyLang = request.nextUrl.searchParams.get('lang')
  if (isLocale(legacyLang) && isPublicLocalizedPath(pathname)) {
    const [, section, slug] = publicPath.split('/')
    const knownSource = section !== 'migrate' || !slug || Object.hasOwn(MIGRATE_SOURCES, slug)
    const knownCase = section !== 'use-case' || !slug || USE_CASE_SLUGS.some((value) => value === slug)
    if (knownSource && knownCase) {
      const target = request.nextUrl.clone()
      target.pathname = localizedHref(publicPath, legacyLang)
      target.searchParams.delete('lang')
      return NextResponse.redirect(target, 308)
    }
  }

  // Only the explicit protected routes and shares below need Supabase.
  if (!isShare && !isKnownProtectedPath(pathname)
    && pathname !== '/api/export/transactions' && pathname !== '/dev/push-gate') {
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, cacheHeaders = {}) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
          // A refreshed session is user-specific even when this response redirects.
          Object.entries(cacheHeaders).forEach(([name, value]) =>
            supabaseResponse.headers.set(name, value)
          )
        },
      },
    }
  )

  // Shared outings use the session to identify a signed-in participant.
  // Refresh the cookie here without requiring sign-in to read the share.
  if (isShare) {
    await supabase.auth.getUser()
    return supabaseResponse
  }

  const { data: { user }, error } = await supabase.auth.getUser()

  if (!user) {
    // 未登入訪問 auth-walled 頁 → redirect 到 sign-in；
    // 從現有 cookie 推算 locale prefix，讓使用者繼續講原語言。
    const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value
    const targetLocale: Locale = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE
    const target = new URL(localizedHref('/sign-in', targetLocale), request.url)
    // #1275: 已知 protected 頁帶 `?next=<pathname>`，登入後回原頁。
    // - 只帶 pathname，不帶 search：/records 的金額篩選會跟著進 PostHog / Supabase log。
    // - 用 searchParams.set 而非字串串接：sign-in 還會讀 `from`（歸因），
    //   串接的 `&` 會讓 next 的內容偽造出別的參數。
    // - API 和開發探測頁不帶（見 lib/auth/protectedPaths.ts）。
    if (isKnownProtectedPath(pathname)) {
      target.searchParams.set('next', pathname)
    }
    // #1540: a NEW response, so Supabase's cookie writes (removals on
    // sign-out-elsewhere, a refreshed session) must be copied onto it —
    // returning the bare redirect dropped them, the browser kept the dead
    // cookie, and /sign-in bounced to /dashboard and back forever. The copy
    // is unconditional and passes auth-js's own removals through unchanged
    // (Supabase's default; it also removes the session when a refresh fails
    // non-retryably). Then, only for a definitive rejection, expire the
    // session cookie ourselves — auth-js leaves e.g. a bad_jwt cookie alone.
    const redirect = copyAuthResponse(supabaseResponse, NextResponse.redirect(target))
    if (isDefinitiveRejection(error)) {
      expireSessionCookies(request, redirect)
      redirect.headers.set('Cache-Control', 'private, no-store')
    }
    return redirect
  }

  return supabaseResponse
}

export const config = {
  // Match actual protected route shapes. A subtree matcher would turn typos
  // such as /settings/unknown into login redirects before Next can return 404.
  // Next statically extracts these literals, so keep the paths inline.
  matcher: [
    '/:page(dashboard|records|trips|outings|assets|review|settings|coming-soon|onboarding|setup)',
    '/:section(trips|outings|assets)/:id([a-zA-Z0-9_-]+)',
    '/review/:month([a-zA-Z0-9_-]+)/:quiz(quiz)?',
    '/settings/:page(currency|import|past-times|recurring|recurring-expense|recurring-income|shortcut-key|trust)',
    '/settings/:kind(recurring-expense|recurring-income)/:id([a-zA-Z0-9_-]+)',
    '/onboarding/past-times',
    '/dev/push-gate',
    '/api/export/transactions',
    '/:locale(zh-TW|zh-CN|en|ja)?/outing/:shareToken([a-zA-Z0-9_-]+)',
    '/:locale(zh-TW|zh-CN|en|ja)?/outing/r/:outingId([a-zA-Z0-9_-]+)',
    {
      source: '/:locale(zh-TW|zh-CN|en|ja)?',
      has: [{ type: 'query', key: 'lang', value: '(?:zh-TW|zh-CN|en|ja)' }],
    },
    {
      source: '/:locale(zh-TW|zh-CN|en|ja)?/:page(sign-in|terms|privacy|migrate|use-case|android-beta)',
      has: [{ type: 'query', key: 'lang', value: '(?:zh-TW|zh-CN|en|ja)' }],
    },
    {
      source: '/:locale(zh-TW|zh-CN|en|ja)?/:section(migrate|use-case)/:slug([a-zA-Z0-9_-]+)',
      has: [{ type: 'query', key: 'lang', value: '(?:zh-TW|zh-CN|en|ja)' }],
    },
    {
      source: '/:locale(zh-TW|zh-CN|en|ja)?/features/:page(outing|shortcuts)',
      has: [{ type: 'query', key: 'lang', value: '(?:zh-TW|zh-CN|en|ja)' }],
    },
  ],
}
