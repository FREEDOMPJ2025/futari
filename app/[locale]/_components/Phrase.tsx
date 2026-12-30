import { Fragment } from 'react'
import { splitPhrases, phraseTextHtml, splitJaQuoteEndings } from '@/lib/i18n/phrase'

/**
 * Heading text with `<wbr>` at phrase boundaries, so Safari / the iOS shell
 * break between phrases instead of inside a word (#1522 follow-up). The `.ph`
 * rule (word-break: keep-all) lives in app/[locale]/layout.tsx.
 * Latin-only text, i.e. all of English, is returned untouched: no wrapper, no
 * extra HTML.
 * `body` adds phrase breaks to zh text. Japanese body text relies on
 * Chromium's `auto-phrase` with extra protection for short quote endings.
 */
export function Phrase({ text, body }: { text: string; body?: boolean }) {
  if (body) {
    const parts = splitJaQuoteEndings(text)
    if (parts) {
      return (
        <>
          {parts.map((part, i) => i % 2 === 0
            ? <Fragment key={i}>{part}</Fragment>
            : <span key={i} className="whitespace-nowrap">{part}</span>)}
        </>
      )
    }
    // One string, not one element per phrase: see phraseTextHtml for why.
    const html = phraseTextHtml(text, true)
    return html ? <span className="ph" dangerouslySetInnerHTML={{ __html: html }} /> : <>{text}</>
  }
  const parts = splitPhrases(text)
  if (!parts) return <>{text}</>
  return (
    <span className="ph">
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {p}
        </Fragment>
      ))}
    </span>
  )
}
