/** #1982 — redact sensitive keys, user identifiers and credential-shaped values. */
import { MASKED_VALUE } from '@/lib/analytics/urlSanitizer'
import {
  balancedEnd,
  headerValue,
  isQuote,
  lineEnd,
  quotedEnd,
  QuoteTracker,
  skipBackslashes,
  stringLineEnd,
  valuesAfterString,
} from './sentryTextScan'

export const FILTERED = '[Filtered]'

const SENSITIVE_SUFFIX =
  /(?:token|secret|password|passwd|cookies?|verifier|authorization|email|apikey|jwt|tokenhash|sessiontokens|ipaddress|xforwardedfor|verificationcode)$/
/** Header names: outside a JSON field their value runs to the end of the line, whatever is in it. */
const HEADER_SUFFIX = /(?:cookies?|authorization|xforwardedfor)$/
const SENSITIVE_KEYS = new Set([
  'code', 'authcode', 'oauthcode', 'authorizationcode', 'state', 'sub',
  'userid', 'uid', 'username', 'session', 'sessionid', 'nonce', 'otp', 'phone', 'codechallenge',
  'displayname', 'userdisplayname',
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

const FILTERED_TOO_LONG = '[Filtered: too long]'
const UNQUOTED_VALUE = /[^\s&;,}\]"'\\]+/y
const AUTH_SCHEME = /(?:Bearer|Basic)\s+/iy
const AUTH_SCHEME_START = /^(?:Bearer|Basic)\s/i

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

/**
 * The name in `match`: an escaped line break or tab (`\\n`, `\\r`, `\\t`) in front
 * of it is a boundary, but the letter may also be the name's own first one
 * (`dir\\token`), so both readings count.
 */
function matchedKey(match: RegExpExecArray): string | undefined {
  const [, lead, name] = match
  return sensitiveKey(name) ?? (lead.length === 2 ? sensitiveKey(lead[1] + name) : undefined)
}

const NAME_PATTERN = '(^|\\\\[nrt]|[^A-Za-z0-9_.-])([A-Za-z0-9_.-]{1,64})(?![A-Za-z0-9_.-])'
const SEPARATOR = /\s*[:=]+\s*/y
/** Inside a header value the named value may also start after an escaped line break. */
const NESTED_SEPARATOR = /\s*[:=]+(?:\s|\\+[nr])*/y
/** `]`: the name was an index (`headers['cookie']: …`). */
const HEADER_SEPARATOR = /\]?\s*[:=]/y

/** The name's own quote with its backslashes (or '') and where the quoted name ends. */
function quotedName(text: string, match: RegExpExecArray): { nameQuote: string; end: number } {
  const quote = match[1]
  const end = match.index + match[0].length
  if (isQuote(quote)) {
    const closing = skipBackslashes(text, end)
    if (text[closing] === quote) {
      let opening = match.index
      while (opening > 0 && text[opening - 1] === '\\') opening--
      if (match.index - opening === closing - end) {
        return { nameQuote: text.slice(opening, match.index + 1), end: closing + 1 }
      }
    }
  }
  return { nameQuote: '', end }
}

function endsWithSensitiveName(text: string): boolean {
  const name = /([A-Za-z0-9_.-]{1,64})\s*[:=]+$/.exec(text.trimEnd())
  return name !== null && sensitiveKey(name[1]) !== undefined
}

function afterSeparator(text: string, separator: RegExp, end: number): number | undefined {
  separator.lastIndex = end
  return separator.test(text) ? separator.lastIndex : undefined
}

/** Whether a quoted or bracketed value ran to the end of `scope` without closing. */
function isOpenValue(scope: string, start: number, end: number, key: string): boolean {
  if (end < scope.length || !/["'\\{[]/.test(scope[start] ?? '')) return false
  return (readValue(`${scope} `, start, key)?.end ?? 0) > scope.length
}

/**
 * A masked value may hold further names (`cookie: a=1; token="…"`,
 * `token=password: …`), and the value of the last one may go on past `end`: a
 * quote or bracket over several lines, or a value on the next line. Masking
 * removes the name, so no later rule would find that rest. Returns the end that
 * covers them all, and whether it is `open`: `scope` ran out inside a quote or
 * bracket. `scope` stops at the string the value sits in, and
 * `restOfLine` gives the end of the line after a part that spanned lines.
 */
function coverNestedValues(
  scope: string,
  start: number,
  end: number,
  restOfLine: (from: number) => number,
): { end: number; open: boolean } {
  const names = new RegExp(NAME_PATTERN, 'g')
  let reach = end
  let from = start
  /** End of the last unquoted value: names inside it whose value is plain text end there too. */
  let plainEnd = -1
  let open = false
  for (;;) {
    // Two back: an escaped line break may be what separates the first name.
    names.lastIndex = Math.max(0, from - 2)
    for (let match = names.exec(scope); match && !open; match = names.exec(scope)) {
      if (names.lastIndex - match[2].length >= reach) break
      const key = matchedKey(match)
      if (key === undefined) continue
      const valueStart = afterSeparator(scope, NESTED_SEPARATOR, quotedName(scope, match).end)
      if (valueStart === undefined) continue
      const opening = scope[valueStart] ?? ''
      const isPlain = !/["'\\{[]/.test(opening) && !AUTH_SCHEME_START.test(scope.slice(valueStart, valueStart + 7))
      if (isPlain && valueStart < plainEnd) continue
      const value = readValue(scope, valueStart, key)
      if (!value) continue
      if (isPlain) plainEnd = value.end
      else open ||= isOpenValue(scope, valueStart, value.end, key)
      // A bracket was read to where it closes, strings included. Anything else
      // may contain the name of a further value.
      if (opening === '{' || opening === '[') names.lastIndex = value.end - 1
      else names.lastIndex = Math.max(match.index + match[0].length, valueStart - 2)
      if (value.end > reach) reach = valueStart < reach ? restOfLine(value.end) : value.end
    }
    if (open || reach >= scope.length || !/(?:Bearer|Basic)\s*$/i.test(scope.slice(Math.max(start, reach - 16), reach))) return { end: reach, open }
    from = reach
    let next = reach
    while (/\s/.test(scope[next] ?? '')) next++
    UNQUOTED_VALUE.lastIndex = next
    if (!UNQUOTED_VALUE.test(scope)) return { end: reach, open }
    reach = UNQUOTED_VALUE.lastIndex
  }
}

/**
 * One pass over every `name: value` / `name=value`. `headers` masks the header
 * names, the other pass all remaining sensitive names. Headers go first: the
 * other rules (these names, URLs, encoded text) end a value at the next
 * delimiter and could swallow a header's name while leaving its value.
 */
function scrubAssignments(text: string, headers: boolean): string {
  const names = new RegExp(NAME_PATTERN, 'g')
  const quotes = new QuoteTracker(text)
  const pieces: string[] = []
  let copied = 0
  for (let match = names.exec(text); match; match = names.exec(text)) {
    const key = matchedKey(match)
    if (key === undefined) continue
    // `?cookie=` / `&cookie=` is a query parameter: its value ends at the next `&`.
    const isParameter = (match[1] === '?' || match[1] === '&') && text[names.lastIndex] === '='
    if ((HEADER_SUFFIX.test(key) && !isParameter) !== headers) continue
    const { nameQuote, end: nameEnd } = quotedName(text, match)
    const start = afterSeparator(text, headers ? HEADER_SEPARATOR : SEPARATOR, nameEnd)
    if (start === undefined) continue
    const level = quotes.levelAt(nameEnd)
    const read = headers ? undefined : readValue(text, start, key)
    const value = headers
      ? headerValue(text, start, level, nameQuote)
      : read && { start, end: read.end, quote: '' }
    if (!value) continue
    /** The closing quote the value ends at, or -1. */
    let closingQuote = -1
    /** Whether the value goes on after that quote. */
    let goesOn = false
    let open = false
    const replacement = read ? read.replacement : value.quote + FILTERED + value.quote
    let end = value.end
    if (value.quote === '' && (replacement === FILTERED || replacement === `Bearer ${FILTERED}`)) {
      const closing = level === -1 ? text.length : quotes.stringEnd(level, start)
      const inString = level !== -1 && value.start <= closing
      const scope = inString ? text.slice(0, Math.max(closing, end)) : text
      const restOfLine = (from: number) => {
        if (!headers) return from
        return inString ? Math.min(stringLineEnd(text, from, level), scope.length) : lineEnd(text, from)
      }
      const own = headers ? readValue(scope, value.start, key) : undefined
      if (own && own.end > end) end = restOfLine(own.end)
      const covered = coverNestedValues(scope, value.start, end, restOfLine)
      end = covered.end
      if (inString && end === closing && closing < text.length) {
        closingQuote = closing
        open = covered.open || (own !== undefined && isOpenValue(scope, value.start, own.end, key))
        goesOn = open || end === value.start
      }
    } else {
      const delimiter = value.quote || (/^\\*["']/.exec(replacement)?.[0] ?? '')
      if (delimiter && replacement === delimiter + FILTERED + delimiter && end - delimiter.length > value.start) {
        closingQuote = end - delimiter.length
      }
    }
    if (end > value.start) {
      pieces.push(text.slice(copied, value.start), replacement)
      copied = end
    }
    if (closingQuote !== -1) {
      goesOn ||= endsWithSensitiveName(text.slice(Math.max(value.start, closingQuote - 80), closingQuote))
      for (const span of goesOn ? valuesAfterString(text, closingQuote, open) : []) {
        pieces.push(text.slice(copied, span.start), span.quote + FILTERED + span.quote)
        copied = span.end
      }
    }
    if (copied <= value.start) continue
    quotes.levelAt(value.start)
    quotes.skipTo(copied)
    // One back: the last masked character may be what separates the next name.
    names.lastIndex = copied - 1
  }
  return copied === 0 ? text : pieces.join('') + text.slice(copied)
}

/** The value of every header-style name in `text` (#1982). See `headerValue`. */
export function scrubHeaderValues(text: string): string {
  return scrubAssignments(text, true)
}

// Emails written back to back count as one: the first match would otherwise
// take the character in front of the second.
const EMAIL_PATTERN = '[A-Za-z0-9._%+-]{1,64}(?:@|%40)(?:[A-Za-z0-9-]{1,63}\\.){1,126}[A-Za-z]{2,63}'
const EMAIL = new RegExp(`(^|[^A-Za-z0-9._%+-])(?:${EMAIL_PATTERN})+`, 'g')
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
  const cleaned = scrubAssignments(scrubHeaderValues(body), false)
    .replace(EMAIL, `$1${FILTERED}`)
    .replace(CREDENTIAL, FILTERED)
    .replace(AUTHORIZATION, `$1Bearer ${FILTERED}`)
    .replace(UUID, `$1${FILTERED}`)
  return marked ? cleaned + LENGTH_MARKER : cleaned
}

// ---------------------------------------------------------------------------
// Values next to their label, in separate items
// ---------------------------------------------------------------------------

/**
 * `console.error('cookie:', value)`, `[['code_verifier', value]]`: name and value
 * are separate items, so neither rule above sees both. The question "would this
 * value be masked if it were written after that text?" is answered by the text
 * rules themselves, with a stand-in for the value: gone afterwards → masked.
 */
const STAND_IN = 'Zq-Value-zQ'
/** Stand-in for a value that `code` / `state` keep (`isSafeValue`). */
const SAFE_STAND_IN = 'zq_value_zq'

function masksWhatFollows(text: string, value: unknown): boolean {
  if (!/[:=]/.test(text)) return false
  const standIn = isSafeValue('code', value) ? SAFE_STAND_IN : STAND_IN
  return !scrubSensitiveText(text + standIn).includes(standIn)
}

/** Text looked at in front of a value; less once there are many values. */
const MAX_LABEL_TEXT = 2_048
const MAX_LABEL_TEXT_MANY = 256
const MANY_VALUES = 64

/**
 * For each value filled into `template` (at `%s`-style or `{}` placeholders,
 * then appended), whether the text in front of it labels it as sensitive.
 */
export function labelledValues(template: string, values: readonly unknown[]): boolean[] {
  const percent = template.split(/%[sdifocOj]/)
  const braces = template.split('{}')
  let literals = percent
  if (percent.length <= values.length && braces.length > values.length) {
    // The SDK appends one `{}` per value; earlier ones are the message's own.
    const own = braces.length - values.length
    literals = [braces.slice(0, own).join('{}'), ...braces.slice(own)]
  }
  let text = ''
  return values.map((value, i) => {
    const limit = i < MANY_VALUES ? MAX_LABEL_TEXT : MAX_LABEL_TEXT_MANY
    text = (text + (literals[i] ?? '') + (i > 0 && i >= literals.length - 1 ? ' ' : '')).slice(-limit)
    const labelled = masksWhatFollows(text, value)
    text += labelled || typeof value !== 'string' ? 'x' : value.slice(-limit)
    return labelled
  })
}

/**
 * Whether `items[index]` is the value of the item before it: a
 * `[name, value]` pair, a header name in a flat list, or a text ending in
 * `name:` / `name=`.
 */
export function isLabelledItem(items: readonly unknown[], index: number): boolean {
  const label = index > 0 && index < items.length ? items[index - 1] : undefined
  if (typeof label !== 'string') return false
  if (label.length <= 64 && /^[\w.-]+$/.test(label)) {
    const key = sensitiveKey(label)
    return key !== undefined && (HEADER_SUFFIX.test(key) || items.length === 2) && !isSafeValue(key, items[index])
  }
  const tail = label.slice(-MAX_LABEL_TEXT_MANY)
  return /[:=]\s*$/.test(tail) && masksWhatFollows(`${tail} `, items[index])
}
