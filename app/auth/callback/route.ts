// OAuth 回跳的三路分支（web / iOS native / Android）與 Supabase Redirect URLs
// 的設定不變量見 docs/superpowers/specs/native-auth-design.md 與
// sign-in-with-apple-design.md。
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db/client'
import { profiles } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'
import { cookies } from 'next/headers'
import { localizedSignInPath } from '@/lib/i18n/server-redirect'
import { safeSameOriginUrl } from '@/lib/auth/nativeRedirect'
import {
  authErrorCodeLabel,
  authErrorStatusLabel,
  oauthErrorDescriptionLabel,
  oauthErrorLabel,
  signInErrorNameLabel,
} from '@/lib/auth/authErrorLabels'
import { LOCALE_COOKIE, DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales-meta'
import { isUuid } from '@/lib/outing/validate'
import { aliasServer, captureServer } from '@/lib/analytics/server'
import {
  AUTH_PLATFORM_PARAM,
  AUTH_PROVIDER_PARAM,
  authPathFromHint,
  authProviderFromHint,
  entrySourceFromParam,
  importResumeSourceFromParam,
  isFirstAuth,
  type AuthPath,
  type AuthProvider,
} from '@/lib/analytics/attribution'

/**
 * Record a failed sign-in so the funnel can tell "tried and failed" apart from
 * "never tried". Both failure branches used to redirect silently, which is why
 * a two-week outage on one platform left no signal at all (#972 / #973).
 *
 * `aid` is the pre-auth anonymous distinct_id that SignInButton carries through
 * the OAuth hop; using it keeps the failure attached to the same person as the
 * `sign_in_started` that preceded it. Without it we still emit the event under a
 * shared bucket id so the count survives — `had_anon_id` marks which is which,
 * since person-level maths on the bucket is meaningless.
 */
const FAILURE_BUCKET_ID = 'anon:auth-callback-failure'

/**
 * Which OAuth provider the session belongs to, when Supabase tells us. Read from
 * `app_metadata.provider`, which is the provider the account was created with —
 * for an account with several linked identities it can name a different one than
 * this sign-in used. Futari never offers identity linking, so in practice the two
 * agree; treat the property as "the account's provider", not a per-attempt fact.
 * Omitted entirely when absent rather than guessed.
 */
function providerOf(user: { app_metadata?: Record<string, unknown> } | null): string | undefined {
  const provider = user?.app_metadata?.provider
  return typeof provider === 'string' && provider ? provider : undefined
}

async function recordAuthFailure(
  rawAid: string | null,
  reason: 'missing_code' | 'exchange_error',
  path: AuthPath,
  provider: AuthProvider | undefined,
  detail?: Record<string, unknown>,
): Promise<void> {
  // `aid` comes back through the query string, so anyone can write it, and it
  // becomes the event's distinct_id. PostHog's own ids are UUIDs; anything else
  // counts as no id at all (#1990).
  const aid = isUuid(rawAid) ? rawAid : null
  await captureServer(aid ?? FAILURE_BUCKET_ID, 'sign_in_failed', {
    reason,
    had_anon_id: !!aid,
    path,
    ...(provider ? { provider } : {}),
    ...detail,
  })
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // `next` 來自 query string，不可信。safeSameOriginUrl 回傳同源的絕對 URL，
  // 其他一律 `${origin}/dashboard`（#1275）。原本的 `startsWith('/') && !startsWith('//')`
  // 放過 `/\evil.com` 這類瀏覽器會當成 protocol-relative 的路徑。
  const nextUrl = safeSameOriginUrl(origin, searchParams.get('next') ?? '/dashboard')
  // Funnel attribution carried through the OAuth redirect by SignInButton.
  const from = searchParams.get('from')
  const aid = searchParams.get('aid')
  // Which flow sent us here (#1769): the shells' in-app browser OAuth tags the
  // callback with `p`; anything unrecognised is `web_oauth`. Analytics label
  // only — it must never feed `next`, the redirect, cookies or the exchange.
  const authPath = authPathFromHint(searchParams.getAll(AUTH_PLATFORM_PARAM))
  // Which provider a web sign-in used (#1990), for the failure events only: a
  // success reads it from the session instead. Same label-only rule as `p`.
  const attemptedProvider = authProviderFromHint(searchParams.getAll(AUTH_PROVIDER_PARAM))

  // Keep the user on their picked locale even when OAuth fails — without an
  // explicit prefix the response 302s to /sign-in, proxy then resets
  // their lang cookie to DEFAULT_LOCALE.
  const signInOnError = await localizedSignInPath('?error=auth_failed')

  if (!code) {
    // No code means the provider bounced us without one. When the user declined
    // consent (or the provider itself errored) it forwards its own reason in
    // `error` / `error_description`. Only fixed labels are recorded, never the
    // raw text — see lib/auth/authErrorLabels.ts.
    await recordAuthFailure(aid, 'missing_code', authPath, attemptedProvider, {
      oauth_error: oauthErrorLabel(searchParams.get('error')),
      oauth_error_description: oauthErrorDescriptionLabel(searchParams.get('error_description')),
    })
    return NextResponse.redirect(new URL(signInOnError, origin))
  }

  const supabase = await createClient()
  const { error, data } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    // Never pass the raw error through — it can carry the auth code. Only the
    // classification fields go to Sentry and PostHog.
    //
    // error_code (#1768) says *why* the exchange failed, which name + status
    // alone cannot. Every field is a closed label (#1990): a value outside the
    // lists in lib/auth/authErrorLabels.ts becomes 'other', 'none' means
    // Supabase gave no code. The tag key is `error_code`, never `code`: `code`
    // is the secret OAuth query param of this very route.
    const errorCode = authErrorCodeLabel(error.code) ?? 'none'
    const errorName = signInErrorNameLabel(error.name)
    const errorStatus = authErrorStatusLabel(error.status)
    await recordAuthFailure(aid, 'exchange_error', authPath, attemptedProvider, {
      error_name: errorName,
      error_status: errorStatus,
      error_code: errorCode,
    })
    Sentry.captureException(
      new Error(`exchangeCodeForSession failed: ${errorName}`),
      {
        tags: { area: 'auth', op: 'exchange_code', error_code: errorCode },
        extra: { status: errorStatus },
      },
    )
    return NextResponse.redirect(new URL(signInOnError, origin))
  }

  // Best-effort: refresh the avatar URL from Google's user_metadata. Google's avatar
  // URLs (lh3.googleusercontent.com/...) rotate periodically and the handle_new_user
  // trigger only writes once at signup. Re-syncing on every sign-in keeps it fresh.
  const newAvatarUrl = (data.user?.user_metadata?.avatar_url as string | undefined) ?? null
  if (data.user && newAvatarUrl) {
    try {
      await db.update(profiles).set({ avatarUrl: newAvatarUrl }).where(eq(profiles.id, data.user.id))
    } catch {
      // Avatar refresh failure should never block sign-in — swallow.
    }
  }

  // Conversion attribution (#734). Bridges the OAuth boundary that memory
  // persistence would otherwise break: alias the pre-auth anonymous events onto
  // this user, then record the conversion with its entry source. All no-ops
  // outside production, and never throws — the redirect always proceeds.
  if (data.user) {
    const userId = data.user.id
    const entrySource = entrySourceFromParam(from)
    const importResumeSource = importResumeSourceFromParam(from)
    const cookieStore = await cookies()
    const localeValue = cookieStore.get(LOCALE_COOKIE)?.value
    const locale = isLocale(localeValue) ? localeValue : DEFAULT_LOCALE

    if (aid) await aliasServer(userId, aid)

    const createdAt = data.user.created_at ? new Date(data.user.created_at) : new Date(0)
    const firstAuth = isFirstAuth(createdAt, new Date())

    const provider = providerOf(data.user)

    await captureServer(
      userId,
      firstAuth ? 'signed_up' : 'signed_in',
      {
        entry_source: entrySource,
        ...(importResumeSource ? { migrate_source: importResumeSource } : {}),
        locale,
        path: authPath,
        ...(provider ? { provider } : {}),
      },
      firstAuth ? { entry_source: entrySource } : undefined,
    )
  }

  return NextResponse.redirect(nextUrl)
}
