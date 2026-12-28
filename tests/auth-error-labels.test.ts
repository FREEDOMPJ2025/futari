import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  AUTH_ERROR_CODES,
  OAUTH_ERRORS,
  SIGN_IN_ERROR_NAMES,
  authErrorCodeLabel,
  authErrorStatusLabel,
  oauthErrorLabel,
  signInErrorNameLabel,
  stackFramesOnly,
} from '@/lib/auth/authErrorLabels'

// #1990 — closed lists, not a shape check: a lowercase_snake_case secret or name
// is exactly what a shape check lets through.
const LOOKS_LIKE_A_CODE = ['mary_chen_private_note', 'secret', 'server_errors', 'a_b', 'toString', 'constructor', '__proto__']

describe('sign-in failure labels', () => {
  it.each(OAUTH_ERRORS)('keeps the OAuth error %s', (value) => {
    expect(oauthErrorLabel(value)).toBe(value)
  })

  it.each([...LOOKS_LIKE_A_CODE, 'SERVER_ERROR', ' server_error', 'server_error\n', 'someone@example.com'])(
    "turns %j into 'other' in every text label",
    (value) => {
      expect(oauthErrorLabel(value)).toBe('other')
      expect(authErrorCodeLabel(value)).toBe('other')
      expect(signInErrorNameLabel(value)).toBe('other')
    },
  )

  it('separates absent from unrecognised', () => {
    expect(oauthErrorLabel(null)).toBeNull()
    expect(oauthErrorLabel('')).toBeNull()
    expect(authErrorCodeLabel(undefined)).toBeNull()
    expect(authErrorCodeLabel(42)).toBe('other')
    expect(signInErrorNameLabel(undefined)).toBe('other')
  })

  it('lets only a plausible HTTP status through', () => {
    expect([0, 400, 503].map(authErrorStatusLabel)).toEqual([0, 400, 503])
    expect([-1, 42, 886912345678, 400.5, NaN, '400', undefined, { a: 1 }].map(authErrorStatusLabel)).toEqual(
      Array(8).fill(null),
    )
  })

  // An SDK upgrade that adds a code or an error class would otherwise be silent:
  // the new reason just reads 'other'.
  const sdk = (file: string) =>
    readFileSync(path.join(process.cwd(), 'node_modules/@supabase/auth-js/dist/main/lib', file), 'utf8')

  it('covers every error code the installed auth-js declares', () => {
    const union = /type ErrorCode = ([^;]+);/.exec(sdk('error-codes.d.ts'))?.[1] ?? ''
    const codes = [...union.matchAll(/'([^']+)'/g)].map((m) => m[1])
    expect(codes.length).toBeGreaterThan(50)
    expect(codes.filter((c) => !AUTH_ERROR_CODES.includes(c))).toEqual([])
  })

  it('covers every error class the installed auth-js declares', () => {
    const names = [...sdk('errors.js').matchAll(/^class (\w+)/gm)].map((m) => m[1]).filter((n) => n !== 'CustomAuthError')
    expect(names.length).toBeGreaterThan(8)
    expect(names.filter((n) => !SIGN_IN_ERROR_NAMES.includes(n))).toEqual([])
  })
})

describe('stackFramesOnly', () => {
  const withStack = (message: string, stack: string) => Object.assign(new Error(message), { stack })

  it('drops a V8 header, a multi-line message and frame queries', () => {
    const message = 'secret one\n    at secret two:1:2\nsecret three'
    const err = withStack(message, `Error: ${message}\n    at tap (https://x.test/_next/a.js?dpl=secret:10:5)\n    at async https://x.test/_next/b.js:3:4`)
    expect(stackFramesOnly(err)).toBe('    at tap (https://x.test/_next/a.js:10:5)\n    at async https://x.test/_next/b.js:3:4')
  })

  it('keeps Safari frames, which carry no message', () => {
    expect(stackFramesOnly(withStack('secret', 'tap@https://x.test/_next/a.js:10:5\n@https://x.test/_next/b.js:3:4'))).toBe(
      'tap@https://x.test/_next/a.js:10:5\n@https://x.test/_next/b.js:3:4',
    )
  })
})
