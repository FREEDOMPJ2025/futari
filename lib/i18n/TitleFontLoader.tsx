'use client'

import { useEffect } from 'react'

export const TITLE_FONT_CSS = '/fonts/noto-sans-tc-title/title.css'

/**
 * Attach the zh-TW title stylesheet only after the window has finished loading,
 * so it can never compete with the first render (#1661). Nothing is preloaded;
 * the woff2 files are fetched on use once the stylesheet is in the page.
 * proxy.ts sends no nonce-based CSP, so a plain <link> needs no nonce.
 */
export function attachTitleFont(doc: Document = document): void {
  if (doc.querySelector(`link[href="${TITLE_FONT_CSS}"]`)) return
  const link = doc.createElement('link')
  link.rel = 'stylesheet'
  link.href = TITLE_FONT_CSS
  doc.head.appendChild(link)
}

export function TitleFontLoader() {
  useEffect(() => {
    if (document.readyState === 'complete') {
      attachTitleFont()
      return
    }
    const onLoad = () => attachTitleFont()
    window.addEventListener('load', onLoad, { once: true })
    return () => window.removeEventListener('load', onLoad)
  }, [])

  return (
    <noscript>
      <link rel="stylesheet" href={TITLE_FONT_CSS} />
    </noscript>
  )
}
