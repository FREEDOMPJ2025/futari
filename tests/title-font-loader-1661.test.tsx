/**
 * #1661 P2-3: the zh-TW title stylesheet must attach only after window load,
 * so it never competes with the first render.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { TitleFontLoader, TITLE_FONT_CSS } from '@/lib/i18n/TitleFontLoader'

const links = () => document.head.querySelectorAll(`link[href="${TITLE_FONT_CSS}"]`)

function setReadyState(value: DocumentReadyState) {
  Object.defineProperty(document, 'readyState', { configurable: true, get: () => value })
}

/** Stub paint timing: `entries` are the paint entries already recorded; returns a callback that fires a new FCP entry. */
function stubPaintTiming(entries: { name: string }[]) {
  let callback: ((list: { getEntries: () => { name: string }[] }) => void) | undefined
  class FakeObserver {
    static supportedEntryTypes = ['paint']
    constructor(cb: typeof callback) {
      callback = cb
    }
    observe() {}
    disconnect() {
      callback = undefined
    }
  }
  vi.stubGlobal('PerformanceObserver', FakeObserver)
  vi.spyOn(performance, 'getEntriesByType').mockImplementation(() => entries as unknown as PerformanceEntryList)
  return () => callback?.({ getEntries: () => [{ name: 'first-contentful-paint' }] })
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  cleanup()
  document.head.querySelectorAll('link').forEach((l) => l.remove())
  delete (document as unknown as Record<string, unknown>).readyState
})

describe('TitleFontLoader', () => {
  it('adds nothing before the window load event, then one stylesheet link after it', () => {
    setReadyState('interactive')
    render(<TitleFontLoader />)
    expect(links()).toHaveLength(0)
    window.dispatchEvent(new Event('load'))
    expect(links()).toHaveLength(1)
    const link = links()[0] as HTMLLinkElement
    expect(link.rel).toBe('stylesheet')
    expect(link.getAttribute('as')).toBeNull()
  })

  it('attaches immediately when the document is already complete', () => {
    setReadyState('complete')
    render(<TitleFontLoader />)
    expect(links()).toHaveLength(1)
  })

  it('never attaches twice', () => {
    setReadyState('complete')
    render(<TitleFontLoader />)
    render(<TitleFontLoader />)
    window.dispatchEvent(new Event('load'))
    expect(links()).toHaveLength(1)
  })

  it('does not attach if unmounted before load, and keeps a noscript fallback', () => {
    setReadyState('interactive')
    const { unmount, container } = render(<TitleFontLoader />)
    expect(container.querySelector('noscript')).not.toBeNull()
    unmount()
    window.dispatchEvent(new Event('load'))
    expect(links()).toHaveLength(0)
  })

  it('puts no preload or blocking stylesheet in the server markup', () => {
    setReadyState('interactive')
    render(<TitleFontLoader />)
    expect(document.head.querySelector('link[rel="preload"]')).toBeNull()
    expect(links()).toHaveLength(0)
  })

  it('waits for the first contentful paint when the load event fires before it', () => {
    setReadyState('interactive')
    const firePaint = stubPaintTiming([])
    render(<TitleFontLoader />)
    window.dispatchEvent(new Event('load'))
    expect(links()).toHaveLength(0)
    firePaint()
    expect(links()).toHaveLength(1)
  })

  it('attaches right after load when the first contentful paint already happened', () => {
    setReadyState('interactive')
    stubPaintTiming([{ name: 'first-contentful-paint' }])
    render(<TitleFontLoader />)
    expect(links()).toHaveLength(0)
    window.dispatchEvent(new Event('load'))
    expect(links()).toHaveLength(1)
  })

  it('does not attach after unmount while waiting for the first paint', () => {
    setReadyState('complete')
    const firePaint = stubPaintTiming([])
    const { unmount } = render(<TitleFontLoader />)
    expect(links()).toHaveLength(0)
    unmount()
    firePaint()
    expect(links()).toHaveLength(0)
  })
})
