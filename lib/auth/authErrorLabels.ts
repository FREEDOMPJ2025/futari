/**
 * Fixed labels for everything a failed sign-in reports to PostHog / Sentry
 * (#1990). OAuth `error`, Supabase error codes, error names and statuses all
 * originate outside this app — the callback's query string can be written by
 * anyone — so each is matched against a closed list and anything else becomes
 * a constant.
 *
 * Membership, never shape: `/^[a-z_]+$/` also accepts a lowercase secret or a
 * name written with underscores. A value missing from a list shows up as
 * `'other'`; the failure looks like `other` growing in PostHog, not like an
 * error. Add the constant here, do not loosen the check.
 *
 * Pure: no imports, no `window`. Plain arrays, so a client bundle that uses one
 * list does not carry the others.
 */

/**
 * OAuth `error` values. `server_error` feeds the PostHog alert in ops-runbook
 * ("Sign in with Apple 外部設定") — it must stay verbatim.
 */
export const OAUTH_ERRORS: readonly string[] = [
  // RFC 6749 §4.1.2.1 (authorization response). Supabase's own errors only use
  // five of these: `oauthErrorMap` in supabase/auth `internal/api/errors.go`.
  'invalid_request',
  'unauthorized_client',
  'access_denied',
  'unsupported_response_type',
  'invalid_scope',
  'server_error',
  'temporarily_unavailable',
  // RFC 6749 §5.2 (token response).
  'invalid_client',
  'invalid_grant',
  'unsupported_grant_type',
  // Supabase forwards the provider's `error` as is (`external_oauth.go`), so
  // OpenID Connect Core §3.1.2.6 applies too, plus Apple's own cancel code.
  'interaction_required',
  'login_required',
  'account_selection_required',
  'consent_required',
  'invalid_request_uri',
  'invalid_request_object',
  'request_not_supported',
  'request_uri_not_supported',
  'registration_not_supported',
  'user_cancelled_authorize',
]

/** null = absent, `'other'` = present but not a known OAuth error. */
export function oauthErrorLabel(value: string | null): string | null {
  if (!value) return null
  return OAUTH_ERRORS.includes(value) ? value : 'other'
}

/**
 * The one description worth keeping: it is what an expired Apple client secret
 * looks like. Kept as the original wording minus everything after the colon, so
 * a query on this prefix still matches events from before #1990.
 */
const EXTERNAL_CODE_EXCHANGE_FAILED = 'Unable to exchange external code'

/** Supabase's text can quote part of the one-time code ("…code: c1a2…"). */
export function oauthErrorDescriptionLabel(value: string | null): string | null {
  if (!value) return null
  return value === EXTERNAL_CODE_EXCHANGE_FAILED || value.startsWith(`${EXTERNAL_CODE_EXCHANGE_FAILED}:`)
    ? EXTERNAL_CODE_EXCHANGE_FAILED
    : 'other'
}

/**
 * Supabase Auth error codes: every constant in supabase/auth
 * `internal/api/apierrors/errorcode.go` (read 2026-12-29), then the ones only
 * `@supabase/auth-js` has. tests/auth-error-labels.test.ts fails when an SDK
 * upgrade brings a code that is not here.
 */
export const AUTH_ERROR_CODES: readonly string[] = [
  'unknown',
  'unexpected_failure',
  'validation_failed',
  'bad_json',
  'email_exists',
  'phone_exists',
  'bad_jwt',
  'not_admin',
  'no_authorization',
  'user_not_found',
  'session_not_found',
  'session_expired',
  'refresh_token_not_found',
  'refresh_token_already_used',
  'flow_state_not_found',
  'flow_state_expired',
  'flow_state_already_used',
  'oauth_client_state_not_found',
  'oauth_client_state_expired',
  'oauth_invalid_state',
  'signup_disabled',
  'user_banned',
  'provider_email_needs_verification',
  'invite_not_found',
  'bad_oauth_state',
  'bad_oauth_callback',
  'oauth_provider_not_supported',
  'unexpected_audience',
  'single_identity_not_deletable',
  'email_conflict_identity_not_deletable',
  'identity_already_exists',
  'email_provider_disabled',
  'phone_provider_disabled',
  'too_many_enrolled_mfa_factors',
  'mfa_factor_name_conflict',
  'mfa_factor_not_found',
  'mfa_ip_address_mismatch',
  'mfa_challenge_expired',
  'mfa_verification_failed',
  'mfa_verification_rejected',
  'insufficient_aal',
  'captcha_failed',
  'saml_provider_disabled',
  'manual_linking_disabled',
  'sms_send_failed',
  'email_not_confirmed',
  'phone_not_confirmed',
  'saml_relay_state_not_found',
  'saml_relay_state_expired',
  'saml_idp_not_found',
  'saml_assertion_no_user_id',
  'saml_assertion_no_email',
  'user_already_exists',
  'sso_provider_not_found',
  'sso_provider_disabled',
  'saml_metadata_fetch_failed',
  'saml_idp_already_exists',
  'sso_domain_already_exists',
  'saml_entity_id_mismatch',
  'conflict',
  'provider_disabled',
  'user_sso_managed',
  'reauthentication_needed',
  'same_password',
  'reauthentication_not_valid',
  'current_password_invalid',
  'current_password_required',
  'otp_expired',
  'otp_disabled',
  'identity_not_found',
  'weak_password',
  'over_request_rate_limit',
  'over_email_send_rate_limit',
  'over_sms_send_rate_limit',
  'bad_code_verifier',
  'anonymous_provider_disabled',
  'hook_timeout',
  'hook_timeout_after_retry',
  'hook_payload_over_size_limit',
  'hook_payload_invalid_content_type',
  'request_timeout',
  'mfa_phone_enroll_not_enabled',
  'mfa_phone_verify_not_enabled',
  'mfa_totp_enroll_not_enabled',
  'mfa_totp_verify_not_enabled',
  'mfa_webauthn_enroll_not_enabled',
  'mfa_webauthn_verify_not_enabled',
  'mfa_verified_factor_exists',
  'mfa_recovery_codes_enroll_not_enabled',
  'mfa_recovery_codes_verify_not_enabled',
  'mfa_recovery_codes_locked',
  'mfa_recovery_codes_sole_factor',
  'mfa_recovery_codes_in_use',
  'invalid_credentials',
  'email_address_not_authorized',
  'email_address_invalid',
  'web3_provider_disabled',
  'web3_unsupported_chain',
  'oauth_dynamic_client_registration_disabled',
  'email_address_not_provided',
  'feature_disabled',
  'oauth_client_not_found',
  'oauth_authorization_not_found',
  'oauth_consent_not_found',
  'request_entity_too_large',
  'custom_provider_not_found',
  'over_custom_provider_quota',
  'passkey_disabled',
  'too_many_passkeys',
  'webauthn_credential_not_found',
  'webauthn_challenge_not_found',
  'webauthn_challenge_expired',
  'webauthn_verification_failed',
  'webauthn_credential_exists',
  // Only in @supabase/auth-js (its `ErrorCode` union and `lib/errors.ts`).
  'reauth_nonce_missing',
  'pkce_code_verifier_not_found',
  'invalid_jwt',
]

/** null = no code given, `'other'` = given but not a known constant. */
export function authErrorCodeLabel(code: unknown): string | null {
  if (code === undefined || code === null || code === '') return null
  return typeof code === 'string' && AUTH_ERROR_CODES.includes(code) ? code : 'other'
}

/** Error names a sign-in can end with. */
export const SIGN_IN_ERROR_NAMES: readonly string[] = [
  // @supabase/auth-js `lib/errors.ts`
  'AuthError',
  'AuthApiError',
  'AuthUnknownError',
  'AuthSessionMissingError',
  'AuthInvalidTokenResponseError',
  'AuthInvalidCredentialsError',
  'AuthImplicitGrantRedirectError',
  'AuthPKCEGrantCodeExchangeError',
  'AuthPKCECodeVerifierMissingError',
  'AuthRetryableFetchError',
  'AuthWeakPasswordError',
  'AuthInvalidJwtError',
  // JavaScript / DOM
  'Error',
  'TypeError',
  'RangeError',
  'ReferenceError',
  'SyntaxError',
  'EvalError',
  'URIError',
  'AggregateError',
  'AbortError',
  'DataError',
  'InvalidAccessError',
  'InvalidStateError',
  'NetworkError',
  'NotAllowedError',
  'NotFoundError',
  'NotSupportedError',
  'OperationError',
  'QuotaExceededError',
  'SecurityError',
  'TimeoutError',
  'UnknownError',
  // webpack (#1314) and lib/action-errors.ts
  'ChunkLoadError',
  'ActionError',
]

export function signInErrorNameLabel(name: unknown): string {
  return typeof name === 'string' && SIGN_IN_ERROR_NAMES.includes(name) ? name : 'other'
}

/** An HTTP status, 0 ("no response", AuthRetryableFetchError), or null. */
export function authErrorStatusLabel(status: unknown): number | null {
  if (typeof status !== 'number' || !Number.isInteger(status)) return null
  return status === 0 || (status >= 100 && status <= 599) ? status : null
}

const STACK_FRAME_RE = /^\s*at .+:\d+:\d+\)?$|^\S*@.+:\d+:\d+$/

/**
 * The call frames of an error's stack without its message. V8 puts the message
 * at the top of `stack`; Safari and Firefox do not. Query strings in frame URLs
 * are dropped.
 */
export function stackFramesOnly(err: Error): string {
  const stack = typeof err.stack === 'string' ? err.stack : ''
  const at = err.message ? stack.indexOf(err.message) : -1
  return (at === -1 ? stack : stack.slice(at + err.message.length))
    .split('\n')
    .map((line) => line.replace(/\?[^\s)'"]*?(?=:\d+:\d+\)?$)/, ''))
    .filter((line) => STACK_FRAME_RE.test(line))
    .join('\n')
}
