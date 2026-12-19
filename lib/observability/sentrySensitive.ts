/** #1982 — redact sensitive keys, user identifiers and credential-shaped values. */
import { MASKED_VALUE } from '@/lib/analytics/urlSanitizer'

export const FILTERED = '[Filtered]'

const SENSITIVE_SUFFIX = /(?:token|secret|password|passwd|cookies?|verifier|authorization|email|apikey|jwt)$/
const SENSITIVE_KEYS = new Set([
  'code', 'authcode', 'oauthcode', 'authorizationcode', 'state', 'sub',
  'userid', 'uid', 'username', 'session', 'sessionid', 'nonce', 'otp', 'phone', 'codechallenge',
])
// Values kept under `code`/`state`: snake_case words (`flow_state_not_found`, `pending`),
// UPPER_SNAKE names (`ECONNRESET`), prefixed numbers (`PGRST116`), SQLSTATEs and short
// status numbers. Anything else (mixed case, hex, long digit runs) is treated as a secret.
const SAFE_IDENTIFIER = /^(?:[a-z]{1,32}(?:_[a-z0-9]{1,32}){0,7}|[A-Z]{1,32}(?:_[A-Z0-9]{1,32}){0,7}|[A-Z]{2,8}\d{1,4}|[0-9A-Z]{5}|\d{1,4})(?![\s\S])/
const MAX_SAFE_NUMBER = 100_000

function sensitiveKey(key: string): string | undefined {
  const normalized = key.toLowerCase().replace(/\.\d+$/, '').replace(/[^a-z0-9]/g, '')
  return SENSITIVE_KEYS.has(normalized) || SENSITIVE_SUFFIX.test(normalized) ? normalized : undefined
}

export function isSensitiveKey(key: string): boolean {
  return sensitiveKey(key) !== undefined
}

function isSafeValue(key: string, value: unknown): boolean {
  return (key === 'code' || key === 'state') &&
    ((typeof value === 'number' && Number.isInteger(value) && Math.abs(value) < MAX_SAFE_NUMBER) ||
      (typeof value === 'string' && SAFE_IDENTIFIER.test(value)))
}

export function shouldFilterSensitiveValue(key: string, value: unknown): boolean {
  const normalized = sensitiveKey(key)
  return normalized !== undefined && !isSafeValue(normalized, value)
}

function isQuote(char: string): boolean {
  return char === '"' || char === "'"
}

function skipBackslashes(text: string, start: number): number {
  let end = start
  while (text[end] === '\\') end++
  return end
}

function quotedEnd(text: string, start: number, quote: string, escapes: number): number {
  for (let i = start; i < text.length; i++) {
    const at = skipBackslashes(text, i)
    if (text[at] === quote && (at - i) % (2 * (escapes + 1)) === escapes) return i
    i = at
  }
  return -1
}

function balancedEnd(text: string, start: number): number {
  const closers: string[] = []
  for (let i = start; i < text.length; i++) {
    const at = skipBackslashes(text, i)
    const char = text[at]
    if (isQuote(char)) {
      const end = quotedEnd(text, at + 1, char, at - i)
      if (end === -1) return -1
      i = skipBackslashes(text, end)
    } else if (at !== i) {
      i = at
    } else if (char === '{' || char === '[') {
      closers.push(char === '{' ? '}' : ']')
    } else if (char === '}' || char === ']') {
      if (char !== closers.pop()) return -1
      if (closers.length === 0) return i + 1
    }
  }
  return -1
}

const FILTERED_TOO_LONG = '[Filtered: too long]'
const UNQUOTED_VALUE = /[^\s&;,}\]"'\\]+/y
const AUTH_SCHEME = /(?:Bearer|Basic)\s+/iy

function readValue(text: string, start: number, key: string): { end: number; replacement: string } | undefined {
  for (const marker of [FILTERED_TOO_LONG, FILTERED]) {
    if (text.startsWith(marker, start)) return { end: start + marker.length, replacement: marker }
  }
  const opening = skipBackslashes(text, start)
  const quote = text[opening]
  if (isQuote(quote)) {
    const delimiter = text.slice(start, opening + 1)
    const close = quotedEnd(text, opening + 1, quote, opening - start)
    const end = close === -1 ? text.length : skipBackslashes(text, close) + 1
    const value = close === -1 ? undefined : text.slice(opening + 1, close)
    const redacted = value === FILTERED || value === FILTERED_TOO_LONG || isSafeValue(key, value)
      ? value
      : FILTERED
    return { end, replacement: delimiter + redacted + delimiter }
  }
  if (text[start] === '{' || text[start] === '[') {
    const end = balancedEnd(text, start)
    return { end: end === -1 ? text.length : end, replacement: FILTERED }
  }
  AUTH_SCHEME.lastIndex = start
  const auth = AUTH_SCHEME.exec(text)
  const valueStart = auth ? AUTH_SCHEME.lastIndex : start
  if (auth && text.startsWith(FILTERED, valueStart)) {
    return { end: valueStart + FILTERED.length, replacement: `Bearer ${FILTERED}` }
  }
  UNQUOTED_VALUE.lastIndex = valueStart
  const value = UNQUOTED_VALUE.exec(text)
  if (!value) return undefined
  if (value[0] === MASKED_VALUE || (!auth && isSafeValue(key, value[0]))) return undefined
  return { end: UNQUOTED_VALUE.lastIndex, replacement: auth ? `Bearer ${FILTERED}` : FILTERED }
}

function scrubAssignments(text: string): string {
  const keys = /(^|[^A-Za-z0-9_.-])([A-Za-z_][A-Za-z0-9_.-]{0,63})(?![A-Za-z0-9_.-])/g
  const separator = /\s*[:=]\s*/y
  const pieces: string[] = []
  let copied = 0
  for (let match = keys.exec(text); match; match = keys.exec(text)) {
    const key = sensitiveKey(match[2])
    if (key === undefined) continue
    let end = keys.lastIndex
    const quote = match[1]
    if (isQuote(quote)) {
      const closingQuote = skipBackslashes(text, end)
      if (text[closingQuote] === quote) {
        let openingQuote = match.index
        while (openingQuote > 0 && text[openingQuote - 1] === '\\') openingQuote--
        if (match.index - openingQuote === closingQuote - end) end = closingQuote + 1
      }
    }
    separator.lastIndex = end
    if (!separator.test(text)) continue
    const start = separator.lastIndex
    const redaction = readValue(text, start, key)
    if (!redaction) continue
    pieces.push(text.slice(copied, start), redaction.replacement)
    copied = redaction.end
    keys.lastIndex = copied
  }
  return copied === 0 ? text : pieces.join('') + text.slice(copied)
}

const EMAIL = /(^|[^A-Za-z0-9._%+-])[A-Za-z0-9._%+-]{1,64}(?:@|%40)(?:[A-Za-z0-9-]{1,63}\.){1,126}[A-Za-z]{2,63}(?![A-Za-z0-9-])/g
const CREDENTIAL = /eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]*|eyJ[A-Za-z0-9_-]{16,}|base64-[A-Za-z0-9+/_=-]{16,}/g
const AUTHORIZATION = /(^|[^A-Za-z0-9_])(?:Bearer|Basic)\s+(?:\[Filtered\]|[A-Za-z0-9._~+/-]+=*)/gi
// A UUID that is a URL path segment (right after `/`) is a route id and is kept,
// the same as the URL scrubber keeps paths; any other UUID in free text is masked.
const UUID = /(^|[^/])[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/gi

// The length cap's end marker stays in place even when a masked value would
// otherwise run over it.
const LENGTH_MARKER = ` ${FILTERED_TOO_LONG}`

export function scrubSensitiveText(text: string): string {
  const marked = text.endsWith(LENGTH_MARKER)
  const body = marked ? text.slice(0, -LENGTH_MARKER.length) : text
  const cleaned = scrubAssignments(body)
    .replace(EMAIL, `$1${FILTERED}`)
    .replace(CREDENTIAL, FILTERED)
    .replace(AUTHORIZATION, `$1Bearer ${FILTERED}`)
    .replace(UUID, `$1${FILTERED}`)
  return marked ? cleaned + LENGTH_MARKER : cleaned
}
