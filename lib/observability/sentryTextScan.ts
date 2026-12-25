/**
 * #1982 — quote and header-value scanning for `sentrySensitive.ts`.
 *
 * Text reaches the scrubber plain, as JSON, or as JSON inside JSON strings, so
 * a quote may carry any number of backslashes. A quote's *level* is how many
 * backslashes escape it at its own nesting depth (0, 1, 3, 7, …); pairs of
 * backslashes in front of that belong to the string's content.
 *
 * Every scan only moves forward, and a caller continues after what a scan
 * consumed, so the work is linear in the text length.
 *
 * When the end of a value is ambiguous the scans take the later candidate.
 * Failure looks like nothing: a value whose end was guessed too early keeps
 * its tail in the Sentry payload, next to a `[Filtered]` that looks right.
 */

export function isQuote(char: string): boolean {
  return char === '"' || char === "'"
}

export function skipBackslashes(text: string, start: number): number {
  let end = start
  while (text[end] === '\\') end++
  return end
}

export function quotedEnd(text: string, start: number, quote: string, escapes: number): number {
  for (let i = start; i < text.length; i++) {
    const at = skipBackslashes(text, i)
    if (text[at] === quote && (at - i) % (2 * (escapes + 1)) === escapes) return i
    i = at
  }
  return -1
}

export function balancedEnd(text: string, start: number): number {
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

/** Largest power of two dividing `n` (`n` > 0). */
function lowBit(n: number): number {
  return n & -n
}

/** Level of a quote preceded by `run` backslashes. */
function quoteLevel(run: number): number {
  return lowBit(run + 1) - 1
}

/** `run` backslashes before `n` / `r` spell a line break inside a string of `level`. */
function isEscapedBreak(text: string, at: number, run: number, level: number): boolean {
  return run > 0 && (text[at] === 'n' || text[at] === 'r') && lowBit(run) === level + 1
}

/**
 * Whether what follows a quote of `level` fits a closing quote: the end of the
 * text, whitespace, `,` `}` `]` `)`, or — for an escaped quote — the line
 * break or closing quote of a string further out.
 */
function closesAt(text: string, after: number, level: number): boolean {
  let next = after
  let inner = level
  for (;;) {
    if (next >= text.length || /[\s,}\])]/.test(text[next])) return true
    if (inner === 0) return false
    const at = skipBackslashes(text, next)
    const run = at - next
    if (run > 0 && (text[at] === 'n' || text[at] === 'r')) return lowBit(run) <= inner
    if (text[at] !== '"' || quoteLevel(run) >= inner) return false
    inner = quoteLevel(run)
    next = at + 1
  }
}

/** Characters a quoted string can follow; a quote after anything else is content. */
const BEFORE_OPENING_RE = /[\s:=,[{(]/

/**
 * Which double-quoted strings are open at a position, tracked while a caller
 * walks the text forward. Apostrophes are ignored: they cannot be told from
 * quotes. A raw line break closes everything (JSON strings never hold one),
 * so a stray quote affects one line at most.
 */
export class QuoteTracker {
  private position = 0
  private open: number[] = []
  private readonly ends = new Map<number, number>()

  constructor(private readonly text: string) {}

  /** Level of the innermost open string at `target`, or -1. */
  levelAt(target: number): number {
    const { text } = this
    while (this.position < target) {
      const char = text[this.position]
      if (char === '\n' || char === '\r') this.open = []
      if (char !== '\\' && char !== '"') {
        this.position++
        continue
      }
      const at = skipBackslashes(text, this.position)
      if (text[at] === '"') this.toggle(this.position, at)
      this.position = at === this.position || text[at] === '"' ? at + 1 : at
    }
    return this.open.length === 0 ? -1 : this.open[this.open.length - 1]
  }

  /** Continue from `position`: the text before it was consumed as a value. */
  skipTo(position: number): void {
    if (position <= this.position) return
    if (/[\r\n]/.test(this.text.slice(this.position, position))) this.open = []
    this.position = position
  }

  /** Where the open string of `level` around `from` closes. Kept per level: many values may share one string. */
  stringEnd(level: number, from: number): number {
    const known = this.ends.get(level)
    if (known !== undefined && known >= from) return known
    const end = stringValueEnd(this.text, from, '"', level, false)
    this.ends.set(level, end)
    return end
  }

  private toggle(start: number, at: number): void {
    const level = quoteLevel(at - start)
    const index = this.open.indexOf(level)
    if (index !== -1) {
      const next = this.text[at + 1]
      if (next === ':' || next === '=' || closesAt(this.text, at + 1, level)) this.open.length = index
      return
    }
    if (start > 0 && !BEFORE_OPENING_RE.test(this.text[start - 1])) return
    while (this.open.length > 0 && this.open[this.open.length - 1] > level) this.open.pop()
    this.open.push(level)
  }
}

/**
 * End of a value inside a string of `level`, from `start`: the start of the
 * closing quote (with its backslashes), or of the first escaped line break
 * when `stopAtBreak`; the text length when neither is found.
 *
 * A quote of the same level whose follower does not fit a closing quote is
 * content that opened a quoted part, so the next one closes that part and is
 * skipped too. With `stopAtBreak`, line breaks inside such a part, or inside
 * the quote or bracket the value starts with, do not end it.
 */
function stringValueEnd(text: string, start: number, quote: string, level: number, stopAtBreak: boolean): number {
  let inPart = false
  /** Closers still expected; `null` once they stopped matching. */
  let closers: string[] | null = []
  /** The open string the value starts with, or inside its brackets. */
  let nested: { char: string; level: number } | undefined
  for (let i = start; i < text.length; i++) {
    const at = skipBackslashes(text, i)
    const run = at - i
    const char = text[at]
    if (char === quote && quoteLevel(run) === level) {
      if (inPart) inPart = false
      else if (closesAt(text, at + 1, level)) return i
      else inPart = true
    } else if (stopAtBreak && !inPart && !nested && closers?.length === 0 && isEscapedBreak(text, at, run, level)) {
      return i
    } else if (closers !== null && (nested || closers.length > 0 || i === start)) {
      if (isQuote(char)) {
        if (!nested) nested = { char, level: quoteLevel(run) }
        else if (nested.char === char && nested.level === quoteLevel(run)) nested = undefined
      } else if (!nested && run === 0) {
        if (char === '{' || char === '[') closers.push(char === '{' ? '}' : ']')
        else if (closers.length > 0 && (char === '}' || char === ']') && closers.pop() !== char) closers = null
      }
    }
    i = at
  }
  return text.length
}

function skipBlank(text: string, start: number): number {
  let i = start
  while (text[i] === ' ' || text[i] === '\t') i++
  return i
}

export function lineEnd(text: string, start: number): number {
  let i = start
  while (i < text.length && text[i] !== '\n' && text[i] !== '\r') i++
  return i
}

/** A masked stretch: `quote` is put around the placeholder when set. */
export type ValueSpan = { start: number; end: number; quote: string }

const JSON_LITERAL = /(?:null|true|false)(?=[\s,}\]]|$)/y

/** To the end of the line; a value that starts with a quote or bracket at least to where that closes. */
function lineValue(text: string, start: number): ValueSpan | undefined {
  let from = skipBlank(text, start)
  while (/\s/.test(text[from] ?? '')) from++
  if (from >= text.length) return undefined
  let to = from
  const opening = skipBackslashes(text, from)
  if (isQuote(text[opening])) to = quotedEnd(text, opening + 1, text[opening], opening - from)
  else if (text[from] === '{' || text[from] === '[') to = balancedEnd(text, from)
  if (to === -1) to = text.length
  return { start: from, end: lineEnd(text, to), quote: '' }
}

/**
 * The value of a header-style name (`cookie`, `authorization`, …), from right
 * after its separator. `level` is the string the name sits in (-1: none);
 * `nameQuote` is the name's own quote with its backslashes, or ''.
 *
 * - quoted name with a quoted value (a JSON field): that value alone;
 * - inside a string: to its closing quote or escaped line break (empty when the
 *   string ends with the name; see `valuesAfterString`);
 * - otherwise: to the end of the line, whatever is in it.
 */
export function headerValue(text: string, start: number, level: number, nameQuote: string): ValueSpan | undefined {
  if (nameQuote !== '') {
    let from = start
    while (/\s/.test(text[from] ?? '')) from++
    const at = skipBackslashes(text, from)
    if (isQuote(text[at])) {
      const close = stringValueEnd(text, at + 1, text[at], quoteLevel(at - from), false)
      const end = close === text.length ? close : skipBackslashes(text, close) + 1
      return { start: from, end, quote: text.slice(from, at + 1) }
    }
    JSON_LITERAL.lastIndex = from
    if (JSON_LITERAL.test(text)) return { start: from, end: JSON_LITERAL.lastIndex, quote: nameQuote }
  }
  if (level === -1) return lineValue(text, start)
  let from = start
  for (;;) {
    while (/\s/.test(text[from] ?? '')) from++
    const at = skipBackslashes(text, from)
    if (!isEscapedBreak(text, at, at - from, level)) break
    from = at + 1
  }
  const end = stringLineEnd(text, from, level)
  return { start: from, end, quote: '' }
}

/** End of the line inside a string of `level`: its closing quote or an escaped line break. */
export function stringLineEnd(text: string, start: number, level: number): number {
  return stringValueEnd(text, start, '"', level, true)
}

const JSON_PUNCTUATION = /(?:(?!\[Filtered\])[\s,:{}[\]()])*/y
/** … or a value that is masked already. */
const JSON_SCALAR = /\[Filtered\]|(?:null|true|false|-?\d[\d.eE+-]*)(?=\s*[,}\]])/y

/**
 * `log("cookie:", value)`: the string that closes at `closing` ends with a name,
 * or inside a bracket or quote of the value (`open`), so the value (goes on)
 * after it. Returns what to mask there:
 *
 * - the next string of a list, all of them when `open`; never a field name, so
 *   the neighbours in `{"note":"cookie:","status":500}` stay;
 * - plain JSON literals alone;
 * - anything else to the end of the line and at least to the next quote.
 */
export function valuesAfterString(text: string, closing: number, open: boolean): ValueSpan[] {
  const spans: ValueSpan[] = []
  const quoteAt = skipBackslashes(text, closing)
  const quote = text[quoteAt]
  const level = quoteLevel(quoteAt - closing)
  // Checked before every sticky match: started past the end it fails and
  // resets `lastIndex` to 0, which would send this loop back to the start.
  for (let i = quoteAt + 1; i < text.length;) {
    JSON_PUNCTUATION.lastIndex = i
    JSON_PUNCTUATION.test(text)
    const inList = /^[\s,]*$/.test(text.slice(i, JSON_PUNCTUATION.lastIndex))
    i = JSON_PUNCTUATION.lastIndex
    if (i >= text.length) break
    const at = skipBackslashes(text, i)
    if ((text[at] === '"' || text[at] === quote) && quoteLevel(at - i) <= level) {
      if (!inList || quoteLevel(at - i) !== level || (spans.length > 0 && !open)) break
      const nameEnd = quotedEnd(text, at + 1, text[at], at - i)
      if (nameEnd !== -1 && /^\\*["']\s*:/.test(text.slice(nameEnd, nameEnd + at - i + 8))) break
      const close = stringValueEnd(text, at + 1, text[at], level, false)
      const end = close === text.length ? close : skipBackslashes(text, close) + 1
      spans.push({ start: i, end, quote: text.slice(i, at + 1) })
      i = end
      continue
    }
    JSON_SCALAR.lastIndex = i
    if (!JSON_SCALAR.test(text)) {
      const next = quotedEnd(text, i, quote, quoteAt - closing)
      spans.push({ start: i, end: Math.max(lineEnd(text, i), next === -1 ? text.length : next), quote: '' })
      break
    }
    spans.push({ start: i, end: JSON_SCALAR.lastIndex, quote: '' })
    i = JSON_SCALAR.lastIndex
  }
  return spans
}
