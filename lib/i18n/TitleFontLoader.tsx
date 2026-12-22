'use client'

import { useEffect } from 'react'
import titleFont from './title-font.json'

export const TITLE_FONT_CSS = '/fonts/noto-sans-tc-title/' + titleFont.css

/**
 * Attach the zh-TW title stylesheet only after the window has finished loading
 * and the first contentful paint has happened, so it can never compete with the
 * first render (#1661). On a fast page the load event can fire before the first
 * paint, and a stylesheet added then would block that paint. Nothing is preloaded;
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

/** Run `run` once the first contentful paint exists (at once when the browser has no paint timing). */
function afterFirstPaint(run: () => void): () => void {
  const hasPaint = (entries: PerformanceEntryList) => entries.some((e) => e.name === 'first-contentful-paint')
  if (
    typeof PerformanceObserver === 'undefined' ||
    !PerformanceObserver.supportedEntryTypes?.includes('paint') ||
    hasPaint(performance.getEntriesByType('paint'))
  ) {
    run()
    return () => {}
  }
  const observer = new PerformanceObserver((list) => {
    if (hasPaint(list.getEntries())) {
      observer.disconnect()
      run()
    }
  })
  observer.observe({ type: 'paint', buffered: true })
  return () => observer.disconnect()
}

export function TitleFontLoader() {
  useEffect(() => {
    let stopPaintWait = () => {}
    const onLoaded = () => {
      stopPaintWait = afterFirstPaint(() => attachTitleFont())
    }
    if (document.readyState === 'complete') {
      onLoaded()
      return () => stopPaintWait()
    }
    window.addEventListener('load', onLoaded, { once: true })
    return () => {
      window.removeEventListener('load', onLoaded)
      stopPaintWait()
    }
  }, [])

  return (
    <noscript>
      <link rel="stylesheet" href={TITLE_FONT_CSS} />
    </noscript>
  )
}
