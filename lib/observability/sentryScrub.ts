/**
 * #1274 — scrub URLs, cookies and client IPs out of everything the Sentry SDK
 * sends: error events, transactions, spans, breadcrumbs and logs.
 *
 * ## Why this exists
 *
 * The page URL reaches Sentry through many side doors, not only
 * `event.request.url`:
 *
 * - error events: `request.url`, `request.query_string` (string, pairs or
 *   object — the SDK uses all three), `request.cookies` / `request.headers`
 *   (server `requestDataIntegration`, client `httpContextIntegration` adds
 *   `Referer`), `request.data` (server action bodies, e.g. the invite token
 *   passed to `acceptInvite`), `contexts.nextjs.request_path`
 *   (`captureRequestError`),
 *   `user.ip_address`;
 * - transactions **do not go through `beforeSend`** — only
 *   `beforeSendTransaction`. Their name, `contexts.trace.data` (`url.full`,
 *   `http.url`, `http.target`, `http.client_ip`, `http.request.header.*`) and
 *   every child span's `data` / `description` carry the raw URL;
 * - breadcrumbs: navigation `data.from` / `data.to`, fetch / xhr `data.url`;
 * - logs (`enableLogs` + `consoleLoggingIntegration`): whatever text was passed
 *   to `console.error` / `console.warn`;
 * - release-health sessions: `did` and `attrs.ip_address`, filled from the
 *   scope user. No `beforeSend*` hook sees them; `sentryScrubIntegration`
 *   strips them in the client's `beforeEnvelope` hook (#1982);
 * - the envelope header of every item type: `trace.transaction` is the root
 *   span's raw name. Same `beforeEnvelope` hook;
 * - stack frames: an inline script's `filename` / `abs_path` is the page URL
 *   (see "Frame locations"), copied to `debug_meta.images[].code_file`.
 *
 * Invite tokens (`/invite/<token>`, `?next=/invite/<token>`), outing share
 * tokens (`/<locale>/outing/<token>`, #1558) and ledger filter values
 * (`/records?fAmtMin=…`) must not leave through any of them. URL rules are
 * the shared ones from `lib/analytics/urlSanitizer.ts`: path and query keys
 * stay (so issues still group and read well), the invite / outing segment
 * becomes `:token`, non-allowlisted query values become `<masked>`.
 *
 * Headers, cookies and request bodies (`request.data`) are removed outright —
 * same on client, server and edge.
 *
 * Database values (#1289): a Drizzle error message ends in `\nparams: <every
 * bound value>`, and Postgres' detail reads `Key (…)=(<values>)` or `Failing
 * row contains (<values>)`. Every Drizzle query and transaction error is
 * stripped at the source, in the database layer (`lib/db/sanitizingQuery.ts`,
 * #1453), and server actions strip again at their boundary; this is the
 * second line for whatever did not come through there (a raw postgres.js
 * client, a hand-built error, a `console.error(err)` of anything else). The
 * free-text fields — exception values, event / logentry messages, breadcrumb
 * messages and console arguments, log messages and parameters — lose the
 * params tail and the value lists; the SQL text and column names stay.
 * Exception stack frames that the SDK parsed out of such a message (not out
 * of the call stack) are dropped (#1451, see "Stack frames" below).
 *
 * ## Contract
 *
 * - Pure: no `window`, no `next/*` at import time. Imported by
 *   `instrumentation-client.ts`, `sentry.server.config.ts` and
 *   `sentry.edge.config.ts`.
 * - Every exported hook **never throws** and never returns `null`. Input is
 *   never mutated (fetch breadcrumbs share their `data` object with the fetch
 *   instrumentation). On any internal failure the hook returns a minimal copy
 *   with URL-bearing fields removed or replaced by `REDACTED_URL` — never the
 *   raw input.
 * - Nested data is walked with a depth, node and size budget and an
 *   ancestor set (#1439, #1982).
 * - Bounded work (#1439): the regex rules see at most 32 KiB of plain text
 *   at a time — a longer stretch is cut to its head and ends in
 *   ` [Filtered: too long]`, the rest dropped, never passed raw. Text up to
 *   256 KiB keeps its JSON structure (so a bulk-insert error still shows its
 *   SQL, code and constraint); longer text is cut first. A console argument
 *   over its budget becomes `[Filtered: too long]`. The hooks run inside the
 *   `console.error` call that produced them, so a slow scrub is a slow
 *   request. Failure looks like nothing: the request is just slower, or a
 *   huge log body arrives cut short.
 *
 * ## What failure looks like
 *
 * - **A hook throws** → the SDK drops the event (`beforeSend*` run inside a
 *   promise chain whose rejection is swallowed) or the throw escapes into
 *   whatever called `addBreadcrumb` / `console.error`. The SDK's own warning
 *   is behind `DEBUG_BUILD`, and `next.config.ts` tree-shakes Sentry debug
 *   logging, so production shows nothing: the error feed simply looks like
 *   "no errors". That is why every hook catches.
 * - **A config stops wiring a hook** → nothing errors either; raw URLs,
 *   cookies and client IPs reappear in Sentry and nobody looks there.
 *   `tests/sentry-scrub-wiring.test.ts` is the only thing that turns red.
 */
import type {
  Breadcrumb,
  BreadcrumbHint,
  Event,
  EventHint,
  getClient,
  Log,
  NodeOptions,
} from '@sentry/nextjs'
import {
  ANALYTICS_URL_PARAM_ALLOWLIST,
  MASKED_VALUE,
  REDACTED_URL,
  sanitizeAnalyticsUrl,
} from '@/lib/analytics/urlSanitizer'
import { isDataExceptionCode, maskFromFirstQuote } from '@/lib/db/sanitizeError'
import {
  FILTERED,
  isLabelledItem,
  isSensitiveKey,
  labelledValues,
  scrubHeaderValues,
  scrubSensitiveText,
  shouldFilterSensitiveValue,
} from './sentrySensitive'

/** `SpanJSON` is not re-exported by `@sentry/nextjs`; take it from the hook. */
type SpanJSON = Parameters<NonNullable<NodeOptions['beforeSendSpan']>>[0]

type AnyRecord = Record<string, unknown>

const ALLOWED_PARAMS = new Set<string>(ANALYTICS_URL_PARAM_ALLOWLIST)

/**
 * Attribute keys holding a client IP. Names from the SDK source:
 * `http.client_ip` (node-core httpServerSpansIntegration), `user.ip_address`
 * (core requestdata, span path), `client.address` (core mcp-server); the rest
 * are OTel conventions other instrumentations use.
 */
const IP_KEYS = new Set([
  'http.client_ip',
  'client.address',
  'user.ip_address',
  'net.peer.ip',
  'net.sock.peer.addr',
  'network.peer.address',
])

/** Query-only attributes (`?a=b` or `a=b`). */
const QUERY_KEYS = new Set(['http.query', 'url.query', 'query_string'])

/** The `#hash` alone — never needed, dropped. */
const FRAGMENT_KEYS = new Set(['http.fragment', 'url.fragment'])

/**
 * Span attributes holding bound query values (#1453): drizzle's own tracer
 * sets `drizzle.query.params` (JSON of every value), OTel database
 * instrumentations use `db.query.parameter.<n>`. Dropped outright — the SQL
 * text in `db.query.text` / `drizzle.query.text` has only `$n` placeholders.
 */
const DB_PARAMETER_KEYS = new Set(['drizzle.query.params'])
const DB_PARAMETER_ATTRIBUTE_RE = /^db\.query\.parameter\./

/** `http.request.header.<name>` / `http.response.header.<name>` span attributes. */
const HEADER_ATTRIBUTE_RE = /^http\.(?:request|response)\.header\./

/** The one header attribute kept: it is what makes browser issues readable. */
const KEPT_HEADER_ATTRIBUTES = new Set(['http.request.header.user_agent'])

/**
 * Attribute / data keys whose value is a URL or path: `url`, `http.url`,
 * `http.target`, `url.full`, `url.path`, `*.referer`, `*_url`, …
 */
function isUrlKey(lowerKey: string): boolean {
  return (
    lowerKey === 'url.full' ||
    lowerKey === 'url.path' ||
    /(?:^|[._])(?:url|href|target|referer|referrer)$/.test(lowerKey)
  )
}

/** Keys inside `event.contexts.<name>` that carry a URL or path. */
const CONTEXT_URL_KEY_RE = /(?:url|path|target|referer|referrer)$/i

function isRecord(value: unknown): value is AnyRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// ---------------------------------------------------------------------------
// String-level scrubbing
// ---------------------------------------------------------------------------

/**
 * A route pattern after `invite` / `outing` (`/invite/[token]`,
 * `/[locale]/outing/[shareToken]`) is not a secret; keeping it verbatim stops
 * us from renaming parameterized transaction names, which would flip their
 * `transaction_info.source` to `custom`.
 */
const TOKEN_ROUTE_PARAM_RE = /(^|\/)(invite|outing)\/(\[{1,2}[\w.]{1,64}\]{1,2})(?=[/?#]|$)/gi

/** A path segment that the URL sanitizer turns into `:token` (#1558 added `outing`). */
const TOKEN_SEGMENT_RE = /(?:^|\/)(?:invite|outing)\//i

/** The follower of `invite` / `outing` / `outing/r` when it is a route pattern or our placeholder. */
const TOKEN_NAME_RE = /(^|\/)(?:invite|outing(?:\/r)?)\/(?:\[{1,2}[\w.]{1,64}\]{1,2}|:token|:id)(?=[/?#]|$)/gi

/** An invite / outing segment followed by an actual value. */
function hasTokenSegment(value: string): boolean {
  return TOKEN_SEGMENT_RE.test(value) && TOKEN_SEGMENT_RE.test(value.replace(TOKEN_NAME_RE, '$1'))
}

function sanitizeUrl(value: string): string {
  const out = sanitizeAnalyticsUrl(value)
  if (/[?#]/.test(value)) return out
  let restored = out
  for (const param of value.matchAll(TOKEN_ROUTE_PARAM_RE)) {
    restored = restored.replace(
      new RegExp(`(^|\\/)${param[2]}\\/:token(?=[/?#]|$)`, 'i'),
      `$1${param[2]}/${param[3]}`,
    )
  }
  return restored
}

/** Absolute URL or something that starts like a path / query. */
function looksLikeUrl(value: string): boolean {
  return /^\s*(?:[a-z][a-z0-9+.-]*:\/\/|[/\\?])/i.test(value)
}

/**
 * Scrub a value that is supposed to be a URL. Non-URL-looking strings are
 * left alone (so an unrelated value under a `*target` key is not rewritten)
 * unless they carry a query, hash or invite / outing segment — then privacy wins.
 */
function scrubUrlValue(value: unknown): unknown {
  if (typeof value !== 'string') return scrubLooseValue(value)
  if (value === '') return value
  if (looksLikeUrl(value) || /[?#]/.test(value) || TOKEN_SEGMENT_RE.test(value)) {
    return sanitizeUrl(value)
  }
  return value
}

/**
 * URLs embedded in free text: `GET /invite/abc?x=1`, `fetch failed:
 * https://…?code=…`. Absolute URLs are always scrubbed; bare paths only when
 * they carry a query, hash or invite / outing segment (so `GET /records` stays
 * byte-identical). No lookbehind — older iOS WebViews reject it at parse
 * time, which would take the whole client Sentry init down with it.
 *
 * `<masked>` counts as part of a URL token: `beforeSendSpan` and
 * `beforeSendTransaction` both scrub the same child span, and without this
 * the second pass would stop at `<` and append a second `<masked>`.
 *
 * The scheme alternative only starts after a character that cannot be part
 * of a scheme (captured as `absLead`, plus any leading digits / `+.-`, which
 * a scheme cannot start with). Without that anchor the engine tried a scheme
 * at every position of a long `[a-z0-9+.-]` run and rescanned the run each
 * time — quadratic: a 100k alphanumeric log line took seconds (#1439). The
 * matches are the same as before: a scheme run is only ever entered at its
 * first letter. The path alternative comes first because the two overlap in
 * one place — a `/` at position 0, which the old order read as a path and
 * the scheme alternative would otherwise take as its lead.
 */
const URL_CHAR = `(?:[^\\s"'<>\`]|${MASKED_VALUE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`
const URL_IN_TEXT_RE = new RegExp(
  `(^|[\\s("'=])(\\/${URL_CHAR}*)|(^|[^a-z0-9+.\\-])([0-9+.\\-]*)([a-z][a-z0-9+.\\-]*:\\/\\/${URL_CHAR}+)`,
  'gi',
)

/** Test-only: lets tests/sentry-scrub-edges.test.ts check the rewrite matches the old pattern. */
export const _URL_IN_TEXT_RE_FOR_TESTS = URL_IN_TEXT_RE

/**
 * #1536 — a personal shortcut key (`fts_sk_` + 43 base64url, lib/shortcutKey.ts)
 * anywhere in text. The prefix is kept so the event still says "a key was
 * here". Matched on the prefix alone (no length), so a truncated or padded
 * copy is masked too. Failure look if this goes: nothing errors; a key pasted
 * into a log line or an error message sits in Sentry, usable until revoked.
 */
const SHORTCUT_KEY_IN_TEXT_RE = /fts_sk_[A-Za-z0-9_-]+/g

/**
 * Percent-encoded text (#1982): `next=%2Finvite%2F…`, `%3Fcode%3D…`, encoded up
 * to `MAX_DECODE_LAYERS` times. A stretch between URL / quote delimiters whose
 * decoded form holds a sensitive value is replaced as a whole. Escapes are
 * decoded one by one, so an incomplete one (cut text) does not stop the check
 * the way `decodeURIComponent` throwing would.
 */
const ENCODED_RUN_RE = /[^\s"'<>`&=(){}[\]\\]+/g
const PERCENT_ESCAPE_RE = /%[0-9a-f]{2}/i
const MAX_DECODE_LAYERS = 3

function scrubEncodedText(text: string): string {
  if (!PERCENT_ESCAPE_RE.test(text)) return text
  return text.replace(ENCODED_RUN_RE, run => (encodesSensitiveText(run) ? FILTERED : run))
}

/** Encoded text goes last: a replaced stretch may contain the name of a value outside it. */
function scrubSensitiveAndEncoded(text: string): string {
  return scrubEncodedText(scrubSensitiveText(text))
}

function encodesSensitiveText(run: string): boolean {
  let text = run
  for (let layer = 0; layer < MAX_DECODE_LAYERS && PERCENT_ESCAPE_RE.test(text); layer++) {
    text = text.replace(/%([0-9a-f]{2})/gi, (_escape, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    if (isSensitiveDecodedText(text)) return true
  }
  return false
}

function isSensitiveDecodedText(text: string): boolean {
  if (hasTokenSegment(text) || text.includes('fts_sk_') || scrubSensitiveText(text) !== text) return true
  if (/:\/\/[^/?#\s]*@/.test(text)) return true
  if (looksLikeUrl(text) && /#./.test(text)) return true
  const query = text.indexOf('?')
  return query !== -1 && text.slice(query + 1).split('&').some(pair => {
    const eq = pair.indexOf('=')
    return eq > 0 && eq < pair.length - 1 && !isAllowedParam(pair.slice(0, eq))
  })
}

function scrubText(value: unknown): unknown {
  if (typeof value !== 'string' || value === '') return value
  return scrubHeaderValues(value).replace(SHORTCUT_KEY_IN_TEXT_RE, 'fts_sk_[Filtered]').replace(
    URL_IN_TEXT_RE,
    (match, lead: string, path: string | undefined, absLead: string, absDigits: string, abs: string | undefined) => {
      if (abs) return `${absLead}${absDigits}${sanitizeUrl(abs)}`
      if (path !== undefined && (/[?#]/.test(path) || TOKEN_SEGMENT_RE.test(path))) return `${lead}${sanitizeUrl(path)}`
      return match
    },
  )
}

// Database error text (#1289). Two shapes reach the hooks:
//
// - plain text (`String(err)`, `err.message`): Drizzle's `\nparams: …` tail
//   with a real newline, Postgres' `Key (…)=(…)` / `Failing row contains (…)`;
// - JSON (`console.error(err)` in a Node process: consoleLoggingIntegration
//   formats each non-primitive argument as `JSON.stringify(normalize(arg))`
//   and joins the arguments with spaces, because `util` is not on
//   globalThis): the values sit in the `message` / `stack` strings, in
//   `"params":[…]`, the cause's `"detail"` / `"where"`, and the cause's
//   message (`invalid input syntax for type uuid: \"…\"`).
//
// The JSON shape is handled structurally (#1439): every JSON argument in the
// text is parsed and walked. Inside it the strings are plain text again, and
// an error's `stack` is cleaned by swapping in its cleaned `message` — so the
// tail ends exactly where the message ends, whatever the bound values
// contain. The regex over the escaped text used to guess that end by
// stopping at the first `\n    at `; a value that itself contained a newline
// and `    at ` ended the scrub early and every later value — a ciphertext,
// say — stayed in the log body.
//
// Failure looks like nothing: the values just sit in the Sentry log body.
// tests/sentry-db-error-envelope.test.ts and tests/sentry-scrub-edges.test.ts
// drive a real client to catch it.

/**
 * Longest stretch of plain text the regex rules run over; a longer piece is
 * cut to its head and ends in `TRUNCATED_SUFFIX`. Keeps the work per value
 * bounded (a hook runs inside the `console.error` call that produced it). A
 * normalized Drizzle error with its stack and cause is a few KB.
 */
const MAX_TEXT_LENGTH = 32_768
/**
 * Longest text parsed for JSON arguments as a whole (linear work: a few
 * scans and `JSON.parse`); anything longer is cut to `MAX_TEXT_LENGTH` first.
 */
const MAX_STRUCTURED_LENGTH = 262_144
/** Budget for one non-string console argument / log parameter. */
const MAX_LOOSE_TEXT = 65_536
const MAX_LOOSE_NODES = 2_000
const MAX_DEPTH = 16
/** A value too large to scrub within budget. Never the raw value. */
const TOO_LONG = '[Filtered: too long]'
/** Appended where text was cut. Never followed by the raw rest. */
const TRUNCATED_SUFFIX = ` ${TOO_LONG}`

/** Plain text: `params:` must start a line, so "bad params: x" mid-sentence stays. */
const DB_PARAMS_TAIL_RE = /(^|\n)params: [\s\S]*$/
/**
 * JSON-escaped text that could not be parsed (truncated, malformed): from
 * `\nparams: ` to the end of the piece (see `scrubDbPlain`).
 */
const DB_PARAMS_TAIL_ESCAPED_RE = /\\nparams: /
/**
 * Postgres row detail: `Key (<columns>)=(<values>) already exists.` and
 * `Failing row contains (<values>).` The values are verbatim — they may hold
 * newlines, parentheses and quotes — so the mask runs to the END of the piece,
 * not to the end of the line (#1439 round 3). A `Key (` whose column list is
 * not closed within 256 characters is masked from `Key (` on.
 */
const PG_KEY_DETAIL_RE = /Key \((?:([^)\n]{0,256})\)=\()?[\s\S]*/
const PG_FAILING_ROW_RE = /Failing row contains \([\s\S]*/
/**
 * Class 22 (data exception) messages quote the rejected input:
 * `invalid input syntax for type uuid: "<value>"` (also `… for enum "Foo": …`),
 * `value "<value>" is out of range for type integer` (22003),
 * `malformed array literal: "<value>"` (also record / range / multirange),
 * `date/time field value out of range: "<value>"` (22008),
 * `invalid value "<value>" for "<format>"` (22007),
 * `invalid byte sequence for encoding "UTF8": 0x…` (22021).
 * Only the opening is matched here; see `maskInvalidInput` for where the value
 * ends. Group 1 is the backslashes before the quote: none in plain text, one
 * when JSON-escaped, three (or more) when the JSON sat inside another JSON
 * string (#1451). Any run counts — text over `MAX_STRUCTURED_LENGTH` is never
 * parsed, so a double-escaped marker there is only ever seen as plain text.
 *
 * Where the SQLSTATE is known (a parsed error object, the original exception,
 * a postgres.js span's `db.response.status_code`), the source rule applies
 * instead, whatever the wording: a class 22 message is masked from its first
 * quote on (`maskFromFirstQuote`, #1453). This list is for text that arrives
 * without its code.
 */
const PG_INVALID_INPUT_HEAD_RE =
  /(?:invalid input (?:syntax|value) for [^:\n]{0,256}: |malformed (?:array|record|range|multirange) literal: |date\/time field value out of range: |invalid byte sequence for encoding |(?:^|[^a-z])(?:invalid )?value )(\\*)"/

/** JSON keys whose value is bound parameters or row context. */
const DB_VALUE_KEYS = new Set(['params', 'parameters', 'args', 'detail', 'where'])

const JSON_SCALAR_RE = /[^,}\]]*/y

/** End index (exclusive) of the JSON value starting at `start`, or -1. */
function jsonValueEnd(text: string, start: number): number {
  let i = start
  while (i < text.length && /\s/.test(text[i])) i++
  if (text[i] === '"') {
    for (i++; i < text.length; i++) {
      if (text[i] === '\\') i++
      else if (text[i] === '"') return i + 1
    }
    return -1
  }
  if (text[i] === '[' || text[i] === '{') {
    let depth = 0
    for (; i < text.length; i++) {
      const c = text[i]
      if (c === '"') {
        for (i++; i < text.length && text[i] !== '"'; i++) if (text[i] === '\\') i++
      } else if (c === '[' || c === '{') depth++
      else if (c === ']' || c === '}') {
        if (--depth === 0) return i + 1
      }
    }
    return -1
  }
  JSON_SCALAR_RE.lastIndex = i
  const m = JSON_SCALAR_RE.exec(text)
  return m ? i + m[0].length : -1
}

/**
 * `"params":[…]`, `"detail":"…"`, … in text that did not parse as JSON: from
 * the first such key to the end → `"params":"[Filtered]"`. Text that did not
 * parse is truncated or malformed, so the end of the value cannot be trusted
 * (a value's own quote may look like its end).
 *
 * The key may be escaped any number of times (`\"params\":`, `\\\"params\\\":`
 * — JSON inside a JSON string, #1451): the same run of backslashes goes back
 * around the `[Filtered]` placeholder.
 */
function maskJsonValueKeys(text: string): Plain {
  if (!text.includes('":')) return { text, open: false }
  // The leading backslashes are counted by hand, not matched: a `\\*` at the
  // start of the pattern would rescan a long backslash run from every
  // position in it (quadratic).
  const re = /"(\w+)\\*"\s*:/g
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (!DB_VALUE_KEYS.has(m[1])) continue
    let from = m.index
    while (from > 0 && text[from - 1] === '\\') from--
    const escape = text.slice(from, m.index)
    return { text: `${text.slice(0, m.index + m[0].length)}${escape}"${FILTERED}${escape}"`, open: true }
  }
  return { text, open: false }
}

/**
 * A scrubbed plain piece. `open` = some rule masked to the end of the piece,
 * so whatever follows (the next console arguments) may be part of that value
 * and is dropped.
 */
type Plain = { text: string; open: boolean }

/**
 * The rejected input of a 22P02-style message, verbatim — it may contain
 * newlines and quotes (`"/x\n<secret>"`, `"x"<secret>"`). Masked from the
 * opening quote to the END of the piece: the closing quote is never searched
 * for, because the text may have been cut (our 32 KiB head, the SDK's
 * `maxValueLength`, a truncated JSON body) and then the last quote in it is
 * one of the value's own (#1439 round 3).
 */
function maskInvalidInput(text: string): Plain {
  const m = PG_INVALID_INPUT_HEAD_RE.exec(text)
  if (!m) return { text, open: false }
  return { text: `${text.slice(0, m.index + m[0].length)}${MASKED_VALUE}${m[1]}"`, open: true }
}

/** Apply `re` once: from its first match to the end becomes `replace(match)`. */
function maskToEnd(piece: Plain, re: RegExp, replace: (m: RegExpExecArray) => string): Plain {
  const m = re.exec(piece.text)
  if (!m) return piece
  return { text: `${piece.text.slice(0, m.index)}${replace(m)}`, open: true }
}

/**
 * The regex rules, for text outside any parsed JSON argument and for every
 * string inside one. A plain piece is untrusted about where a value ends: it
 * may have been cut anywhere, and a value may contain newlines, quotes,
 * parentheses or something that looks like a stack frame or a JSON argument.
 * So every rule masks from its marker to the END of the piece, and the pieces
 * after it are dropped (`open`). Precise masking — keeping the frames after
 * a message, the fields after `params` — only happens on parsed JSON
 * (`scrubDbJson`, `scrubDbStack`), where the structure is known to be
 * complete.
 */
function scrubDbPlain(text: string): Plain {
  let piece = maskInvalidInput(text)
  const keys = maskJsonValueKeys(piece.text)
  piece = { text: keys.text, open: piece.open || keys.open }
  piece = maskToEnd(piece, DB_PARAMS_TAIL_ESCAPED_RE, () => `\\nparams: ${FILTERED}`)
  piece = maskToEnd(piece, PG_KEY_DETAIL_RE, m =>
    m[1] === undefined ? `Key (${MASKED_VALUE})` : `Key (${m[1]})=(${MASKED_VALUE})`)
  piece = maskToEnd(piece, PG_FAILING_ROW_RE, () => `Failing row contains (${MASKED_VALUE})`)
  return piece
}

type Piece = { text: string; json?: unknown }

/** JSON arguments tried per text; the rest is left to the regex rules. */
const MAX_JSON_ATTEMPTS = 16

/**
 * Split text into console arguments that are JSON (each starts the text or
 * follows a space, ends it or precedes a space, and parses) and the plain
 * text around them.
 */
function splitJsonArguments(text: string): Piece[] {
  const pieces: Piece[] = []
  let plainStart = 0
  let attempts = 0
  for (let i = 0; i < text.length && attempts < MAX_JSON_ATTEMPTS; i++) {
    const c = text[i]
    if ((c !== '{' && c !== '[') || (i > 0 && text[i - 1] !== ' ')) continue
    attempts++
    const end = jsonValueEnd(text, i)
    if (end === -1 || (end < text.length && text[end] !== ' ')) continue
    let json: unknown
    try {
      json = JSON.parse(text.slice(i, end))
    } catch {
      continue
    }
    if (i > plainStart) pieces.push({ text: text.slice(plainStart, i) })
    pieces.push({ text: text.slice(i, end), json })
    plainStart = end
    i = end - 1
  }
  if (plainStart < text.length) pieces.push({ text: text.slice(plainStart) })
  return pieces
}

/**
 * An error's stack starts with `Name: message`, so the params tail in it ends
 * exactly where the message does: swap in the cleaned message and clean the
 * header and the rest (the frames) on their own. Only that header occurrence
 * counts — the message must sit on the stack's first line. Anything else (a
 * stack that does not start with its message, a short message that also
 * appears inside the values) gets the plain rules, which cut from
 * `\nparams:` to the end, frames and all.
 */
function scrubDbStack(stack: string, message: unknown, depth: number, dataException = false): string {
  const at = typeof message === 'string' && message !== '' ? stack.indexOf(message) : -1
  if (at === -1 || stack.slice(0, at).includes('\n')) {
    return scrubDbText(dataException ? maskFromFirstQuote(stack) : stack, depth)
  }
  const msg = message as string
  return (
    scrubDbText(stack.slice(0, at), depth) +
    scrubDbText(dataException ? maskFromFirstQuote(msg) : msg, depth) +
    scrubDbText(stack.slice(at + msg.length), depth)
  )
}

/**
 * An error object whose `code` is a class 22 SQLSTATE (#1453): its message is
 * masked from the first quote on, whatever the wording — the same rule as
 * `sanitizeDbError` at the source.
 */
function isDataExceptionRecord(record: AnyRecord): boolean {
  return isDataExceptionCode(record.code)
}

/** `Name: message` of an Error, class 22 messages masked from the first quote. */
function errorText(error: Error): string {
  const message = isDataExceptionCode((error as Error & { code?: unknown }).code)
    ? maskFromFirstQuote(error.message)
    : error.message
  return `${error.name}: ${message}`
}

/**
 * Walk a parsed JSON argument. Same reference back when nothing changed, so
 * an untouched argument keeps its exact text.
 */
function scrubDbJson(value: unknown, depth: number): unknown {
  if (typeof value === 'string') return scrubSensitiveMessage(scrubDbText(value, depth + 1))
  if (typeof value !== 'object' || value === null) return value
  if (depth > MAX_DEPTH) return FILTERED
  if (Array.isArray(value)) {
    let changed = false
    const out = value.map((item, index) => {
      const cleaned = isLabelledItem(value, index) ? FILTERED : scrubDbJson(item, depth + 1)
      if (cleaned !== item) changed = true
      return cleaned
    })
    return changed ? out : value
  }
  const record = value as AnyRecord
  const dataException = isDataExceptionRecord(record)
  let changed = false
  const out: AnyRecord = Object.create(null)
  for (const [key, item] of Object.entries(record)) {
    let cleaned: unknown
    if (DB_VALUE_KEYS.has(key) || shouldFilterSensitiveValue(key, item)) cleaned = FILTERED
    else if (key === 'stack' && typeof item === 'string') cleaned = scrubSensitiveMessage(scrubDbStack(item, record.message, depth + 1, dataException))
    else if (key === 'message' && dataException && typeof item === 'string') cleaned = scrubSensitiveMessage(scrubDbText(maskFromFirstQuote(item), depth + 1))
    else cleaned = scrubDbJson(item, depth + 1)
    if (cleaned !== item) changed = true
    out[key] = cleaned
  }
  return changed ? out : value
}

/**
 * Database values out of free text. `depth` counts JSON nested inside JSON
 * strings; past 2 levels only the regex rules run.
 */
function scrubDbText(value: string, depth = 0): string {
  // A real-newline tail can only sit in plain text (JSON escapes newlines):
  // cut it and everything after it, JSON arguments included.
  const text = value.replace(DB_PARAMS_TAIL_RE, `$1params: ${FILTERED}`)
  if (text === '') return text
  const pieces = depth <= 2 && /[{[]/.test(text) ? splitJsonArguments(text) : [{ text }]
  let out = ''
  for (const piece of pieces) {
    if (piece.json !== undefined) {
      const cleaned = scrubDbJson(piece.json, depth)
      out += cleaned === piece.json ? piece.text : JSON.stringify(cleaned)
      continue
    }
    // Bounded regex work: scrub only the head of a long piece and drop the
    // rest. A cut can only remove values, never unmask them, because every
    // plain rule masks to the end of the piece.
    const truncated = piece.text.length > MAX_TEXT_LENGTH
    const scrubbed = scrubDbPlain(truncated ? piece.text.slice(0, MAX_TEXT_LENGTH) : piece.text)
    out += scrubbed.text
    if (truncated) {
      out += TRUNCATED_SUFFIX
      break
    }
    // A mask ran to the end of this piece: the rest may belong to its value.
    if (scrubbed.open) break
  }
  return out
}

/** URL and sensitive-value rules on text that already went through the database rules (#1982). */
function scrubSensitiveMessage(value: string): string {
  return scrubSensitiveAndEncoded(scrubText(value) as string)
}

/** Free text: the database and URL rules, then sensitive values and user ids (#1982). */
function scrubMessageText(value: unknown): unknown {
  const cleaned = scrubDbAndUrlText(value)
  return typeof cleaned === 'string' ? scrubSensitiveAndEncoded(cleaned) : cleaned
}

/**
 * Free text: database values first, then URLs. Text up to
 * `MAX_STRUCTURED_LENGTH` keeps its structure (a bulk-insert error's JSON
 * body still shows its SQL, code and constraint; only over-long plain pieces
 * are cut); longer text is cut to its first `MAX_TEXT_LENGTH` characters
 * before anything else runs.
 */
function scrubDbAndUrlText(value: unknown): unknown {
  if (typeof value !== 'string' || value === '') return value
  if (value.length > MAX_STRUCTURED_LENGTH) {
    return `${scrubText(scrubDbText(value.slice(0, MAX_TEXT_LENGTH))) as string}${TRUNCATED_SUFFIX}`
  }
  return scrubText(scrubDbText(value))
}

class OverBudget extends Error {}

/**
 * A value that may or may not be text: console arguments, log parameters,
 * `logentry.params`. Strings are scrubbed; an `Error` becomes its scrubbed
 * `name: message`; an object or array is walked (not serialized — #1439) and
 * a cleaned copy replaces it when something changed. Over budget (size,
 * node count) → `TOO_LONG`.
 */
function scrubLooseValue(value: unknown): unknown {
  if (typeof value === 'string') return scrubMessageText(value)
  if (value instanceof Error) return scrubMessageText(errorText(value))
  if (typeof value !== 'object' || value === null) return value
  const budget = { text: MAX_LOOSE_TEXT, nodes: MAX_LOOSE_NODES }
  try {
    return scrubLooseNode(value, budget, new Set<object>(), 0)
  } catch (err) {
    // A throwing getter / proxy trap: the argument goes, not the whole hook
    // (JSON.stringify throwing used to do the same).
    return err instanceof OverBudget ? TOO_LONG : FILTERED
  }
}

function spendText(budget: { text: number }, text: string): void {
  budget.text -= text.length
  if (budget.text < 0) throw new OverBudget()
}

function scrubLooseNode(
  value: unknown,
  budget: { text: number; nodes: number },
  ancestors: Set<object>,
  depth: number,
): unknown {
  if (--budget.nodes < 0) throw new OverBudget()
  if (typeof value === 'string') {
    if (value === '') return value
    spendText(budget, value)
    return scrubMessageText(value)
  }
  if (typeof value !== 'object' || value === null) return value
  if (value instanceof Error) {
    const text = errorText(value)
    spendText(budget, text)
    return scrubMessageText(text)
  }
  // Binary: no text to scan (its JSON form was numbers), and walking a large
  // buffer index by index would blow the node budget for nothing.
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return value
  if (depth > MAX_DEPTH || ancestors.has(value)) return FILTERED
  ancestors.add(value)
  try {
    // The SDK serializes an object through its `toJSON` after the hooks ran
    // (a `URL` has no own keys, so walking it finds nothing): do it here and
    // clean the result. A `Date` only ever yields a timestamp.
    if (Object.prototype.toString.call(value) === '[object URL]') {
      const href = String((value as URL).href)
      spendText(budget, href)
      return scrubUrlField(href)
    }
    const { toJSON } = value as { toJSON?: unknown }
    if (typeof toJSON === 'function' && !(value instanceof Date)) {
      const json: unknown = toJSON.call(value)
      if (json !== value) return scrubLooseNode(json, budget, ancestors, depth + 1)
    }
    if (Array.isArray(value)) {
      let changed = false
      const out = value.map((item, index) => {
        const cleaned = isLabelledItem(value, index) ? FILTERED : scrubLooseNode(item, budget, ancestors, depth + 1)
        if (cleaned !== item) changed = true
        return cleaned
      })
      return changed ? out : value
    }
    const record = value as AnyRecord
    const dataException = isDataExceptionRecord(record)
    let changed = false
    const out: AnyRecord = Object.create(null)
    for (const key of Object.keys(record)) {
      spendText(budget, key)
      const item = record[key]
      // Left on the copy, it would hand the original back to the serializer.
      if (key === 'toJSON' && typeof item === 'function') {
        changed = true
        continue
      }
      let cleaned: unknown
      if (DB_VALUE_KEYS.has(key) || shouldFilterSensitiveValue(key, item)) {
        if (--budget.nodes < 0) throw new OverBudget()
        cleaned = FILTERED
      } else if (key === 'stack' && typeof item === 'string') {
        if (--budget.nodes < 0) throw new OverBudget()
        spendText(budget, item)
        cleaned = item.length > MAX_TEXT_LENGTH ? TOO_LONG : scrubSensitiveMessage(scrubDbStack(item, record.message, 0, dataException))
      } else if (key === 'message' && dataException && typeof item === 'string') {
        if (--budget.nodes < 0) throw new OverBudget()
        spendText(budget, item)
        cleaned = scrubMessageText(maskFromFirstQuote(item))
      } else {
        cleaned = scrubLooseNode(item, budget, ancestors, depth + 1)
      }
      if (cleaned !== item) changed = true
      out[key] = cleaned
    }
    return changed ? out : value
  } finally {
    ancestors.delete(value)
  }
}

/** Values passed next to the text that labels them: console arguments, log and message parameters. */
function scrubLabelledValues(template: string, values: readonly unknown[]): unknown[] {
  const labelled = labelledValues(template, values)
  return values.map((value, i) => (labelled[i] ? FILTERED : scrubLooseValue(value)))
}

function scrubConsoleArguments(args: readonly unknown[]): unknown[] {
  const [first, ...rest] = args
  const cleaned = typeof first === 'string'
    ? [scrubLooseValue(first), ...scrubLabelledValues(first, rest)]
    : scrubLabelledValues('', args)
  return cleaned.map((value, i) => (isLabelledItem(args, i) ? FILTERED : value))
}

function scrubQueryBody(value: string): string {
  const hasMark = value.startsWith('?')
  const body = hasMark ? value.slice(1) : value
  if (body === '') return value
  const out = sanitizeAnalyticsUrl(`?${body}`)
  if (out === REDACTED_URL) return REDACTED_URL
  const cleaned = scrubSensitiveMessage(out.startsWith('?') ? out.slice(1) : out)
  return hasMark ? `?${cleaned}` : cleaned
}

function isAllowedParam(key: unknown): boolean {
  return typeof key === 'string' && ALLOWED_PARAMS.has(key.trim().toLowerCase())
}

/** An allowlisted parameter keeps its value, minus anything sensitive in it (#1982). */
function scrubQueryValue(key: string, raw: unknown): string {
  return isAllowedParam(key) && typeof raw === 'string' ? scrubSensitiveMessage(raw) : MASKED_VALUE
}

/**
 * `request.query_string` comes as a string, `[key, value][]` or a plain
 * object depending on the integration. Same shape out; unknown shape → gone.
 */
function scrubQueryString(value: unknown): unknown {
  if (value === undefined || value === null) return value
  if (typeof value === 'string') return scrubQueryBody(value)
  if (Array.isArray(value)) {
    const pairs: Array<[string, string]> = []
    for (const pair of value) {
      if (!Array.isArray(pair) || typeof pair[0] !== 'string') continue
      const [key, raw] = pair as [string, unknown]
      pairs.push([scrubSensitiveMessage(key), scrubQueryValue(key, raw)])
    }
    return pairs
  }
  if (isRecord(value)) {
    const out: Record<string, string> = {}
    for (const [key, raw] of Object.entries(value)) {
      out[scrubSensitiveMessage(key)] = scrubQueryValue(key, raw)
    }
    return out
  }
  return undefined
}

// ---------------------------------------------------------------------------
// Stack frames (#1451)
// ---------------------------------------------------------------------------
//
// The SDK builds `exception.values[].stacktrace.frames` by running a line
// parser over `err.stack`, and `err.stack` starts with the whole message. The
// node parser is not anchored: ANY stack line containing `at ` becomes a
// frame, and whatever follows `at ` becomes its filename / module / function.
// So a Drizzle error whose `params:` line holds a value with ` at ` in it
// (`…,/AB at CD,v1:k1:<ciphertext>`), or a 22P02 message whose quoted input
// continues on a new line, yields a "frame" named after the bound values —
// the ciphertext lands in `filename` and `module`. Errors thrown through
// `db` are not affected: the database layer (`lib/db/sanitizingQuery.ts`,
// #1453) rewrites the message and stack before anyone catches them. This is
// the second line, for a driver error that reaches Sentry some other way.
//
// Every frame is checked here; a frame that fails is dropped:
//
// 1. no field (filename, abs_path, module, function) may carry a database
//    marker (`params: `, `Key (`, …) — the same rules as free text;
// 2. the filename must look like a code location: a path (`/…`, `C:\…`,
//    `node:…`, `app:///…`, `webpack-internal:///…`, anything with a `/`)
//    with a line number, or one of V8's location-less markers
//    (`<anonymous>`, `native`, `index 0`). Never a comma, quote or newline —
//    a params line is comma-joined;
// 3. the frame's text must not come from a message: when the original error
//    (and its `cause` chain) is available, the message lines containing `at `
//    are collected, and a frame whose filename (or `function (`) appears in
//    them was parsed out of the message, not out of the call stack. This is
//    what catches a value shaped exactly like a frame (`x at /a/b.js:1:2`).
//    Messages longer than `MAX_FRAME_MESSAGE_TEXT` in total cannot be checked
//    within budget; then every frame is dropped.
//
// Real frames (app code, node_modules, `node:` internals, bundler paths) pass
// all three. Known cost: an `eval at …` frame has a comma in its filename
// and is dropped; so is a `(native)` frame (the SDK gives it the previous
// frame's filename and no line number), and a real frame whose path is
// quoted in a message line that contains `at `. Residual: without the
// original error (a hand-built `captureEvent`) and with the exception value
// cut by the SDK, a value shaped exactly like `x at /a/b.js:1:2` still passes
// rule 2 — it shows only its own frame-shaped text, not the values after it.
//
// Failure looks like nothing: the Sentry issue's stack trace just shows an
// odd extra frame whose file name is a piece of user data.

/** Total message text (the `cause` chain) checked against frames. */
const MAX_FRAME_MESSAGE_TEXT = 1_048_576
/** The node line parser only looks at the first 1024 characters of a line. */
const STACK_LINE_LIMIT = 1_024
const MAX_CAUSE_DEPTH = 8
/** V8 frames without a file location: `(<anonymous>)`, `(native)`, `Promise.all (index 0)`, `evalmachine.<anonymous>`. */
const NO_LOCATION_FILENAME_RE = /^(?:native|index \d+|[\w.$-]*<anonymous>)$/
/** A path: has a separator, or is a `node:` builtin. */
const CODE_PATH_RE = /[/\\]|^node:/
/** Never in a code location; always in a comma-joined params line or a quoted value. */
const NOT_IN_CODE_RE = /[,"\n\r\t]/
const MAX_FUNCTION_LENGTH = 512

function safeDecodeURI(text: string): string {
  try {
    return decodeURI(text)
  } catch {
    return text
  }
}

/**
 * Message lines (of the original error and its causes, plus the event's own
 * exception values) that the SDK's node line parser could have turned into a
 * frame: each line containing `at ` within its first 1024 characters, cut
 * there. `null` when the messages are over budget — nothing can be vouched for.
 */
function collectFrameSuspects(event: AnyRecord, hint: EventHint | undefined): string | null {
  const messages: string[] = []
  const values = safeGet(event.exception, 'values')
  if (Array.isArray(values)) {
    for (const v of values) {
      const value = safeGet(v, 'value')
      if (typeof value === 'string') messages.push(value)
    }
  }
  const seen = new Set<unknown>()
  let error: unknown = safeGet(hint, 'originalException')
  for (let depth = 0; depth < MAX_CAUSE_DEPTH && typeof error === 'object' && error !== null && !seen.has(error); depth++) {
    seen.add(error)
    const message = safeGet(error, 'message')
    if (typeof message === 'string') messages.push(message)
    error = safeGet(error, 'cause')
  }
  let total = 0
  let out = ''
  for (const message of messages) {
    total += message.length
    if (total > MAX_FRAME_MESSAGE_TEXT) return null
    let start = 0
    while (start <= message.length) {
      let end = message.indexOf('\n', start)
      if (end === -1) end = message.length
      const line = message.slice(start, Math.min(end, start + STACK_LINE_LIMIT))
      if (line.includes('at ')) {
        out += `${line}\n`
        const decoded = safeDecodeURI(line)
        if (decoded !== line) out += `${decoded}\n`
      }
      start = end + 1
    }
  }
  return out
}

/**
 * #1453 — the class 22 rule for exception values. An exception value is the
 * bare message; its SQLSTATE is on the original error (or somewhere down its
 * `cause` chain, which linkedErrors turns into more values). For each class
 * 22 error there, the text up to and including its message's first quote is
 * the "head"; an exception value containing that head is masked from there
 * to its end. Matching on the head alone still works when the SDK cut the
 * value short.
 */
function dataExceptionHeads(hint: EventHint | undefined): string[] {
  const heads: string[] = []
  const seen = new Set<unknown>()
  let error: unknown = safeGet(hint, 'originalException')
  for (let depth = 0; depth < MAX_CAUSE_DEPTH && typeof error === 'object' && error !== null && !seen.has(error); depth++) {
    seen.add(error)
    const message = safeGet(error, 'message')
    if (isDataExceptionCode(safeGet(error, 'code')) && typeof message === 'string') {
      const q = message.indexOf('"')
      if (q !== -1) heads.push(message.slice(0, q + 1))
    }
    error = safeGet(error, 'cause')
  }
  return heads
}

function maskDataExceptionValue(value: unknown, heads: string[]): unknown {
  if (typeof value !== 'string' || heads.length === 0) return value
  for (const head of heads) {
    const at = value.indexOf(head)
    if (at !== -1) return `${value.slice(0, at + head.length)}${MASKED_VALUE}"`
  }
  return value
}

function hasDbMarker(value: string): boolean {
  return scrubDbText(value) !== value
}

/** See the section comment. `suspects` from `collectFrameSuspects`. */
function isCodeFrame(frame: unknown, suspects: string): boolean {
  if (!isRecord(frame)) return false
  for (const key of ['filename', 'abs_path', 'module', 'function'] as const) {
    const value = frame[key]
    if (value === undefined || value === null) continue
    if (typeof value !== 'string' || hasDbMarker(value)) return false
  }
  const fn = frame.function as string | undefined
  if (fn !== undefined && (fn.length > MAX_FUNCTION_LENGTH || NOT_IN_CODE_RE.test(fn))) return false
  if (fn !== undefined && fn !== '?' && suspects.includes(`${fn} (`)) return false
  for (const key of ['filename', 'abs_path'] as const) {
    const path = frame[key] as string | undefined
    if (path === undefined || path === '') continue
    if (NO_LOCATION_FILENAME_RE.test(path)) continue
    if (NOT_IN_CODE_RE.test(path) || !CODE_PATH_RE.test(path)) return false
    const lineno = frame.lineno
    if (typeof lineno !== 'number' || !Number.isInteger(lineno) || lineno < 1) return false
    if (suspects.includes(path)) return false
  }
  return true
}

// Frame locations (#1982)
//
// The frames that pass `isCodeFrame` still name where the code came from, and
// for an inline script that is the page URL: invite token, OAuth code and all.
// So each location is either
//
// - a bundle or file path, kept byte for byte except for its query, hash and
//   `user:pass@`. Source maps and issue grouping match on it, and route chunks
//   (`…/invite/[token]/page-x.js`) look like token URLs without being any; or
// - anything else, cleaned like a URL. A location with nothing to remove comes
//   back unchanged, without the URL parser's normalization.
//
// What decides is the start of the path, never a word somewhere in the URL.
// Failure looks like nothing: either the page URL sits in the frame's file
// name, or every frame of a route chunk stops matching its source map.

const WEB_LOCATION_RE = /^((?:https?|app):\/\/)([^/\\]*)([^]*)$/i
const PARENT_SEGMENT_RE = /(?:^|[/\\])(?:\.|%2e){2}(?:[/\\]|$)/i
const FILE_LOCATION_RE = /^(?:file:\/\/|\/(?!\/)|[a-z]:[\\/])/i
const BUILD_DIRECTORY_RE = /[/\\](?:\.next[/\\]server|node_modules)[/\\]/

/** The path to keep for a bundle or file location (no query or hash in `path`), else `undefined`. */
function assetLocation(path: string): string | undefined {
  if (/^webpack-internal:/i.test(path)) return path
  const web = WEB_LOCATION_RE.exec(path)
  if (web) {
    const [, scheme, authority, pathname] = web
    if (!pathname.startsWith('/_next/') || PARENT_SEGMENT_RE.test(pathname)) return undefined
    return `${scheme}${authority.slice(authority.lastIndexOf('@') + 1)}${pathname}`
  }
  if (!FILE_LOCATION_RE.test(path)) return undefined
  const directory = BUILD_DIRECTORY_RE.exec(path)
  return directory && !hasTokenSegment(path.slice(0, directory.index + 1)) ? path : undefined
}

function scrubFrameLocation(location: string): string {
  const cut = location.search(/[?#]/)
  const asset = assetLocation(cut === -1 ? location : location.slice(0, cut))
  if (asset !== undefined) return asset
  const hasUrlParts = cut !== -1 || /^[^/\\]*:\/\/[^/\\]*@/.test(location) || hasTokenSegment(location)
  const cleaned = hasUrlParts ? sanitizeUrl(location) : location
  return scrubSensitiveAndEncoded(cleaned.replace(SHORTCUT_KEY_IN_TEXT_RE, 'fts_sk_[Filtered]'))
}

/** `module` is derived from the file name, so it goes when the file name had to change. */
function scrubFrame(frame: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...frame }
  for (const key of ['filename', 'abs_path'] as const) {
    const location = frame[key]
    if (typeof location !== 'string') continue
    out[key] = scrubFrameLocation(location)
    if (out[key] !== location) delete out.module
  }
  if (typeof frame.function === 'string' && scrubSensitiveMessage(frame.function) !== frame.function) out.function = '?'
  return out
}

/**
 * `exception.values[]` with every frame that fails `isCodeFrame` removed and
 * the others cleaned. A stack trace whose frames cannot be checked is removed.
 */
function scrubExceptionFrames(values: unknown[], suspects: string | null): unknown[] {
  return values.map(v => {
    if (!isRecord(v) || v.stacktrace === undefined || v.stacktrace === null) return v
    if (!isRecord(v.stacktrace) || !Array.isArray(v.stacktrace.frames)) {
      const out = { ...v }
      delete out.stacktrace
      return out
    }
    const frames = suspects === null ? [] : v.stacktrace.frames.filter(f => isCodeFrame(f, suspects)).map(scrubFrame)
    return { ...v, stacktrace: { ...v.stacktrace, frames } }
  })
}

/** `code_file` is a copy of a frame's location: the same rule keeps the two equal. */
function scrubDebugMeta(meta: AnyRecord): AnyRecord {
  const out: AnyRecord = { ...meta }
  if (Array.isArray(meta.images)) {
    out.images = meta.images.map(image =>
      isRecord(image) && typeof image.code_file === 'string'
        ? { ...image, code_file: scrubFrameLocation(image.code_file) }
        : image)
  }
  return out
}

// ---------------------------------------------------------------------------
// Structure-level scrubbing (throws are caught by the exported hooks)
// ---------------------------------------------------------------------------

/**
 * A log's `sentry.message.parameter.<n>` attributes: the arguments as passed,
 * labelled by `sentry.message.template` (`cookie: {}`, `token=%s`).
 */
function scrubMessageParameters(data: AnyRecord): Map<string, unknown> {
  const template = data['sentry.message.template']
  if (typeof template !== 'string') return new Map()
  const values: unknown[] = []
  while (`${MESSAGE_PARAMETER}${values.length}` in data) values.push(data[`${MESSAGE_PARAMETER}${values.length}`])
  return new Map(scrubLabelledValues(template, values).map((value, i) => [`${MESSAGE_PARAMETER}${i}`, value]))
}

const MESSAGE_PARAMETER = 'sentry.message.parameter.'

/**
 * Span / trace / breadcrumb / log attributes. `extraUrlKeys` adds keys that
 * are URLs only in that container (breadcrumb `from` / `to`).
 */
function scrubAttributes(data: unknown, extraUrlKeys?: ReadonlySet<string>): unknown {
  if (!isRecord(data)) return scrubLooseValue(data)
  const out: AnyRecord = Object.create(null)
  const parameters = scrubMessageParameters(data)
  for (const [key, value] of Object.entries(data)) {
    const lower = key.toLowerCase()
    if (parameters.has(key)) {
      out[key] = parameters.get(key)
      continue
    }
    if (IP_KEYS.has(lower) || FRAGMENT_KEYS.has(lower)) continue
    if (DB_PARAMETER_KEYS.has(lower) || DB_PARAMETER_ATTRIBUTE_RE.test(lower)) continue
    if (shouldFilterSensitiveValue(key, value)) {
      out[key] = FILTERED
    } else if (HEADER_ATTRIBUTE_RE.test(lower)) {
      out[key] = KEPT_HEADER_ATTRIBUTES.has(lower) ? scrubLooseValue(value) : FILTERED
    } else if (QUERY_KEYS.has(lower)) {
      out[key] = typeof value === 'string' ? scrubQueryBody(value) : scrubQueryString(value)
    } else if (isUrlKey(lower) || extraUrlKeys?.has(lower)) {
      out[key] = scrubUrlField(value)
    } else if (extraUrlKeys === BREADCRUMB_URL_KEYS && lower === 'arguments' && Array.isArray(value)) {
      out[key] = scrubConsoleArguments(value)
    } else {
      out[key] = scrubLooseValue(value)
    }
  }
  return out
}

function scrubUrlField(value: unknown): unknown {
  const cleaned = scrubUrlValue(value)
  return typeof cleaned === 'string' ? scrubSensitiveMessage(cleaned) : cleaned
}

function scrubRequest(request: unknown): AnyRecord | undefined {
  if (!isRecord(request)) return undefined
  const out: AnyRecord = { ...request }
  if ('url' in out) out.url = scrubUrlField(out.url)
  if ('query_string' in out) {
    const qs = scrubQueryString(out.query_string)
    if (qs === undefined) delete out.query_string
    else out.query_string = qs
  }
  delete out.cookies
  delete out.headers
  // The request body. On the server, `httpServerIntegration` buffers textual
  // bodies up to 10 KB and `requestDataIntegration` copies them here — a
  // server action POST carries its arguments, so `acceptInvite(token)` puts
  // the invite token in it, `joinOuting(shareToken, …)` the outing share token
  // (#1558), and ledger actions put descriptions and amounts.
  // `sentry.server.config.ts` already turns `data` off; this is the second
  // line, and covers client / edge events that set it some other way.
  // Failure looks like nothing: the token just sits in the issue's
  // "Request → Body" panel.
  delete out.data
  // Older SDKs put `REMOTE_ADDR` here.
  delete out.env
  return out
}

const TRACE_CONTEXT_SCALARS = new Set(['trace_id', 'span_id', 'parent_span_id', 'op', 'origin'])

function scrubContexts(contexts: unknown): unknown {
  if (!isRecord(contexts)) return scrubLooseValue(contexts)
  const out: AnyRecord = Object.create(null)
  for (const [name, context] of Object.entries(contexts)) {
    if (shouldFilterSensitiveValue(name, context)) {
      out[name] = FILTERED
      continue
    }
    if (!isRecord(context)) {
      out[name] = scrubLooseValue(context)
      continue
    }
    const copy: AnyRecord = Object.create(null)
    for (const [key, value] of Object.entries(context)) {
      if (shouldFilterSensitiveValue(key, value)) {
        copy[key] = FILTERED
      } else if (name === 'trace' && key === 'data') {
        copy.data = scrubAttributes(value)
      } else if (name === 'trace' && key === 'status') {
        copy.status = scrubSpanStatus(value, context.data)
      } else if (name === 'trace' && TRACE_CONTEXT_SCALARS.has(key) && typeof value !== 'object') {
        copy[key] = value
      } else if (CONTEXT_URL_KEY_RE.test(key)) {
        copy[key] = scrubUrlField(value)
      } else {
        copy[key] = scrubLooseValue(value)
      }
    }
    out[name] = copy
  }
  return out
}

const BREADCRUMB_URL_KEYS: ReadonlySet<string> = new Set(['from', 'to'])

/**
 * A console breadcrumb's message is its arguments joined as text, where a list
 * is only comma-separated values: `[['code_verifier', value]]` reads
 * `code_verifier,<value>` and no text rule applies. A list that needed cleaning
 * is replaced in the message by its cleaned form (#1982).
 */
function replaceCleanedLists(message: string, args: readonly unknown[]): string {
  let out = message
  for (const arg of args) {
    if (!Array.isArray(arg)) continue
    const cleaned = scrubLooseValue(arg)
    if (cleaned === arg) continue
    const raw = listText(arg)
    if (raw) out = out.split(raw).join(listText(cleaned) ?? FILTERED)
  }
  return out
}

/** `String(value)`, or `undefined` for a list holding something without a text form. */
function listText(value: unknown): string | undefined {
  try {
    return String(value)
  } catch {
    return undefined
  }
}

function scrubBreadcrumbInner(breadcrumb: Breadcrumb): Breadcrumb {
  const out: Breadcrumb = { ...breadcrumb }
  if ('message' in out) {
    const args = isRecord(out.data) && Array.isArray(out.data.arguments) ? out.data.arguments : []
    const message = typeof out.message === 'string' ? replaceCleanedLists(out.message, args) : out.message
    out.message = scrubMessageText(message) as string | undefined
  }
  if ('data' in out) out.data = scrubAttributes(out.data, BREADCRUMB_URL_KEYS) as Breadcrumb['data']
  return out
}

/**
 * A span's `status` is free text when it failed: the postgres.js integration
 * puts the raw Postgres message there (`invalid input syntax for type uuid:
 * "<value>"`) and the SQLSTATE in `db.response.status_code`. Class 22 → the
 * source rule (mask from the first quote); every status gets the text rules.
 * Failure looks like nothing: the value just sits in the span's status in
 * the trace view.
 */
function scrubSpanStatus(status: unknown, data: unknown): unknown {
  if (typeof status !== 'string') return scrubLooseValue(status)
  if (status === '') return status
  const code = isRecord(data) ? data['db.response.status_code'] : undefined
  return scrubMessageText(isDataExceptionCode(code) ? maskFromFirstQuote(status) : status)
}

function scrubSpanInner(span: SpanJSON): SpanJSON {
  const out: SpanJSON = { ...span }
  if ('status' in out) out.status = scrubSpanStatus(out.status, span.data) as SpanJSON['status']
  if (typeof out.description === 'string') out.description = scrubSensitiveMessage(out.description)
  if ('data' in out) out.data = scrubAttributes(out.data) as SpanJSON['data']
  if (Array.isArray(out.links)) {
    out.links = out.links.map(link =>
      isRecord(link) && 'attributes' in link ? { ...link, attributes: scrubAttributes(link.attributes) } : link) as SpanJSON['links']
  }
  return out
}

function scrubRecordValues(record: AnyRecord): AnyRecord {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [
    key,
    shouldFilterSensitiveValue(key, value) ? FILTERED : scrubLooseValue(value),
  ]))
}

/** Exception `type` and `mechanism.data` (#1982); the value and the frames have their own rules. */
function scrubExceptionFields(exception: AnyRecord, heads: string[]): AnyRecord {
  const out: AnyRecord = { ...exception }
  if ('value' in out) out.value = scrubMessageText(maskDataExceptionValue(out.value, heads))
  if ('type' in out) out.type = scrubMessageText(out.type)
  if (isRecord(out.mechanism) && 'data' in out.mechanism) {
    const { data } = out.mechanism
    out.mechanism = { ...out.mechanism, data: isRecord(data) ? scrubRecordValues(data) : scrubLooseValue(data) }
  }
  return out
}

const USER_FIELDS = new Set(['ip_address', 'id', 'email', 'username', 'name'])

function scrubEventInner<T extends Event>(event: T, hint: EventHint | undefined): T {
  const out = { ...event } as T & AnyRecord
  if ('request' in out) {
    const request = scrubRequest(out.request)
    if (request) out.request = request
    else delete out.request
  }
  if (typeof out.transaction === 'string') {
    out.transaction = scrubSensitiveMessage(out.transaction)
  }
  if (typeof out.message === 'string') out.message = scrubMessageText(out.message) as string
  if (isRecord(out.logentry)) {
    const logentry: AnyRecord = { ...out.logentry }
    if ('message' in logentry) logentry.message = scrubMessageText(logentry.message)
    if (Array.isArray(logentry.params)) {
      const template = typeof out.logentry.message === 'string' ? out.logentry.message : ''
      logentry.params = scrubLabelledValues(template, logentry.params)
    }
    out.logentry = logentry as Event['logentry']
  }
  if (isRecord(out.exception) && Array.isArray(out.exception.values)) {
    // Frames first: the suspects come from the raw (unscrubbed) messages.
    const suspects = collectFrameSuspects(out, hint)
    const heads = dataExceptionHeads(hint)
    out.exception = {
      ...out.exception,
      values: scrubExceptionFrames(out.exception.values, suspects).map(v =>
        isRecord(v) ? scrubExceptionFields(v, heads) : v),
    } as Event['exception']
  }
  if (isRecord(out.debug_meta)) out.debug_meta = scrubDebugMeta(out.debug_meta) as Event['debug_meta']
  if ('fingerprint' in out) {
    if (Array.isArray(out.fingerprint)) out.fingerprint = out.fingerprint.map(part => scrubLooseValue(part) as string)
    else delete out.fingerprint
  }
  if ('contexts' in out) out.contexts = scrubContexts(out.contexts) as Event['contexts']
  if ('extra' in out) {
    out.extra = (isRecord(out.extra) ? scrubRecordValues(out.extra) : scrubLooseValue(out.extra)) as Event['extra']
  }
  if (isRecord(out.tags)) {
    const tags: AnyRecord = { ...out.tags }
    for (const [key, value] of Object.entries(tags)) {
      if (shouldFilterSensitiveValue(key, value)) tags[key] = FILTERED
      else tags[key] = isUrlKey(key.toLowerCase()) ? scrubUrlField(value) : scrubLooseValue(value)
    }
    out.tags = tags as Event['tags']
  }
  if ('user' in out) {
    const entries = isRecord(out.user) ? Object.entries(out.user) : []
    const user = Object.fromEntries(entries
      .filter(([key]) => !USER_FIELDS.has(key.toLowerCase()) && !isSensitiveKey(key))
      .map(([key, value]) => [key, scrubLooseValue(value)]))
    if (Object.keys(user).length > 0) out.user = user as Event['user']
    else delete out.user
  }
  if (Array.isArray(out.spans)) {
    out.spans = out.spans.filter(isRecord).map(s => scrubSpanInner(s as unknown as SpanJSON)) as Event['spans']
  }
  // Second line: breadcrumbs were scrubbed when recorded, but anything added
  // before `init` or via scope data bypasses `beforeBreadcrumb`.
  if (Array.isArray(out.breadcrumbs)) {
    out.breadcrumbs = out.breadcrumbs.filter(isRecord).map(b => scrubBreadcrumbInner(b as Breadcrumb))
  }
  return out
}

function scrubLogInner(log: Log): Log {
  const out: Log = { ...log }
  const message: unknown = out.message
  if (typeof message === 'string') {
    out.message = scrubMessageText(message) as string
  } else if (message !== undefined && message !== null) {
    // Parameterized string (a `String` object). Template and parameters were
    // already copied into `sentry.message.*` attributes, scrubbed below.
    const text = String(message)
    const cleaned = scrubMessageText(text) as string
    if (cleaned !== text) out.message = cleaned
  }
  if ('attributes' in out) out.attributes = scrubAttributes(out.attributes) as Log['attributes']
  return out
}

// ---------------------------------------------------------------------------
// Fallbacks — used only when the scrub above threw
// ---------------------------------------------------------------------------

/** Read a property without letting a throwing getter escape. */
function safeGet(source: unknown, key: string): unknown {
  try {
    return isRecord(source) ? source[key] : undefined
  } catch {
    return undefined
  }
}

function pickScalars(source: unknown, keys: readonly string[]): AnyRecord {
  const out: AnyRecord = {}
  for (const key of keys) {
    const value = safeGet(source, key)
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      out[key] = value
    }
  }
  return out
}

/**
 * Kept by the fallbacks. Not `status`: on a failed database span it is the
 * raw Postgres message (#1453), and the fallback runs exactly when the scrub
 * could not be trusted.
 */
const SPAN_SCALAR_KEYS = [
  'span_id',
  'trace_id',
  'parent_span_id',
  'start_timestamp',
  'timestamp',
  'op',
  'origin',
  'is_segment',
] as const

function fallbackSpan(span: unknown): SpanJSON {
  return {
    ...pickScalars(span, SPAN_SCALAR_KEYS),
    span_id: String(safeGet(span, 'span_id') ?? ''),
    trace_id: String(safeGet(span, 'trace_id') ?? ''),
    start_timestamp: Number(safeGet(span, 'start_timestamp') ?? 0),
    description: REDACTED_URL,
    data: { 'sentry.scrub_failed': true },
  } as SpanJSON
}

function fallbackEvent<T>(event: unknown): T {
  const out: AnyRecord = pickScalars(event, [
    'event_id',
    'type',
    'timestamp',
    'start_timestamp',
    'level',
    'platform',
    'environment',
    'release',
    'dist',
  ])
  out.transaction = REDACTED_URL
  out.message = 'Sentry scrub failed; event reduced'
  out.tags = { scrub_failed: 'true' }
  const trace = safeGet(safeGet(event, 'contexts'), 'trace')
  if (isRecord(trace)) {
    out.contexts = {
      trace: { ...pickScalars(trace, SPAN_SCALAR_KEYS), data: { 'sentry.scrub_failed': true } },
    }
  }
  const spans = safeGet(event, 'spans')
  if (Array.isArray(spans)) {
    try {
      out.spans = spans.map(fallbackSpan)
    } catch {
      out.spans = []
    }
  }
  return out as T
}

function fallbackBreadcrumb(breadcrumb: unknown): Breadcrumb {
  return pickScalars(breadcrumb, ['type', 'category', 'level', 'timestamp', 'event_id']) as Breadcrumb
}

function fallbackLog(log: unknown): Log {
  const level = safeGet(log, 'level')
  return {
    level: (typeof level === 'string' ? level : 'error') as Log['level'],
    message: 'Sentry scrub failed; log reduced',
    attributes: { 'sentry.scrub_failed': true },
  }
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/** `beforeSend` and `beforeSendTransaction`. Never throws, never returns null. */
export function scrubSentryEvent<T extends Event>(event: T, hint?: EventHint): T {
  try {
    if (!isRecord(event)) return fallbackEvent<T>(event)
    return scrubEventInner(event, hint)
  } catch {
    return fallbackEvent<T>(event)
  }
}

/**
 * `beforeSendSpan`. Must always return a span — returning nothing only logs a
 * (tree-shaken) warning and sends the original. Note the SDK deep-merges the
 * returned root span back into the transaction, so keys removed here survive
 * on the root span; `beforeSendTransaction` (same scrub) removes them there.
 */
export function scrubSentrySpan(span: SpanJSON): SpanJSON {
  try {
    if (!isRecord(span)) return fallbackSpan(span)
    return scrubSpanInner(span)
  } catch {
    return fallbackSpan(span)
  }
}

/**
 * `beforeBreadcrumb`. The SDK does not catch here: a throw escapes into
 * whoever recorded the breadcrumb (history / fetch handlers, app code).
 */
export function scrubSentryBreadcrumb(breadcrumb: Breadcrumb, _hint?: BreadcrumbHint): Breadcrumb {
  try {
    if (!isRecord(breadcrumb)) return fallbackBreadcrumb(breadcrumb)
    return scrubBreadcrumbInner(breadcrumb)
  } catch {
    return fallbackBreadcrumb(breadcrumb)
  }
}

/**
 * `beforeSendLog`. Not caught by the SDK either — a throw would escape into
 * the `console.error` / `console.warn` call that produced the log.
 */
export function scrubSentryLog(log: Log): Log {
  try {
    if (!isRecord(log)) return fallbackLog(log)
    return scrubLogInner(log)
  } catch {
    return fallbackLog(log)
  }
}

// ---------------------------------------------------------------------------
// Envelopes
// ---------------------------------------------------------------------------

/** Release-health item types. None of the `beforeSend*` hooks sees them. */
const SESSION_ITEM_TYPES = new Set(['session', 'sessions'])

function isSessionItem(item: unknown): boolean {
  return Array.isArray(item) && isRecord(item[0]) && SESSION_ITEM_TYPES.has(item[0].type as string)
}

/** Removes the identifying fields in place; `false` when the item cannot be checked. */
function scrubSessionPayload(payload: unknown): boolean {
  if (!isRecord(payload)) return false
  delete payload.did
  if (!('attrs' in payload)) return true
  if (!isRecord(payload.attrs)) return false
  delete payload.attrs.ip_address
  return true
}

/**
 * `trace.transaction` in the envelope header: the root span's name, raw. The
 * trace object may be the one a running span still uses, so it is replaced by
 * a copy, never written to. A header that cannot be cleaned loses its trace.
 */
function scrubTraceHeader(header: unknown): void {
  if (!isRecord(header)) return
  try {
    if (!isRecord(header.trace) || !('transaction' in header.trace)) return
    const trace: AnyRecord = { ...header.trace }
    if (typeof trace.transaction === 'string') trace.transaction = scrubMessageText(trace.transaction)
    else delete trace.transaction
    header.trace = trace
  } catch {
    try {
      delete header.trace
    } catch {
      // The SDK builds a fresh, writable header for every envelope.
    }
  }
}

/**
 * `beforeEnvelope` client hook (#1982). Cleans the trace header of every
 * envelope, then the session items. Release-health sessions skip every
 * `beforeSend*` hook, yet the SDK fills a session's `did` from the scope user
 * (`id`, else `email`, else `username`) and `attrs.ip_address` from
 * `user.ip_address` — the fields `scrubSentryEvent` removes from events. Both
 * are removed here; status, error count, duration and release still go out.
 * A session item that cannot be checked is dropped. Never throws: the SDK
 * emits this hook inside `sendEnvelope`.
 */
export function scrubSentryEnvelope(envelope: unknown): void {
  if (!Array.isArray(envelope)) return
  scrubTraceHeader(envelope[0])
  if (!Array.isArray(envelope[1])) return
  const items: unknown[] = envelope[1]
  try {
    const kept = items.filter(item => !isSessionItem(item) || scrubSessionPayload((item as unknown[])[1]))
    if (kept.length !== items.length) items.splice(0, items.length, ...kept)
  } catch {
    try {
      const kept = items.filter(item => !isSessionItem(item))
      items.splice(0, items.length, ...kept)
    } catch {
      // The SDK builds a fresh, writable envelope for every send.
    }
  }
}

type SentryClient = NonNullable<ReturnType<typeof getClient>>

/**
 * Wires `scrubSentryEnvelope` into a client. Listed in every config's
 * `integrations` (tests/sentry-scrub-wiring.test.ts guards this).
 */
export function sentryScrubIntegration() {
  return {
    name: 'SentryScrub',
    setup(client: SentryClient) {
      client.on('beforeEnvelope', scrubSentryEnvelope)
    },
  }
}

