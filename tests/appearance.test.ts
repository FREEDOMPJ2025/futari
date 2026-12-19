// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  APPEARANCE_KEY,
  APPEARANCE_INIT_SCRIPT,
  THEME_COLOR,
  parseAppearance,
  resolveTheme,
  applyAppearance,
  saveAppearance,
  readAppearance,
} from '@/lib/appearance'

function mockSystem(dark: boolean) {
  const listeners: Array<() => void> = []
  const mq = {
    matches: dark,
    addEventListener: (_: string, f: () => void) => listeners.push(f),
  }
  window.matchMedia = vi.fn().mockReturnValue(mq) as unknown as typeof window.matchMedia
  return {
    flip(next: boolean) {
      mq.matches = next
      listeners.forEach((f) => f())
    },
  }
}

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  })
  mockSystem(false)
  document.documentElement.removeAttribute('data-theme')
  document.head.innerHTML =
    '<meta name="theme-color" content="#F4EFE6" media="(prefers-color-scheme: light)">' +
    '<meta name="theme-color" content="#141414" media="(prefers-color-scheme: dark)">'
})

describe('appearance preference', () => {
  it('parses unknown or missing values as system', () => {
    expect(parseAppearance(null)).toBe('system')
    expect(parseAppearance('purple')).toBe('system')
    expect(parseAppearance('dark')).toBe('dark')
    expect(parseAppearance('light')).toBe('light')
  })

  it('resolves system from the OS and forced choices regardless of it', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('applyAppearance sets data-theme on the root and the theme-color metas', () => {
    expect(applyAppearance('dark', false)).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
      expect(m.getAttribute('content')).toBe(THEME_COLOR.dark)
      expect(m.hasAttribute('media')).toBe(false)
    }
  })

  it('saveAppearance stores light/dark and clears the key for system', () => {
    saveAppearance('dark')
    expect(localStorage.getItem(APPEARANCE_KEY)).toBe('dark')
    expect(readAppearance()).toBe('dark')
    saveAppearance('system')
    expect(localStorage.getItem(APPEARANCE_KEY)).toBeNull()
    expect(readAppearance()).toBe('system')
  })
})

describe('inline init script (runs before first paint)', () => {
  const run = () => new Function(APPEARANCE_INIT_SCRIPT)()

  it('follows the system when nothing is stored, and tracks changes', () => {
    const sys = mockSystem(true)
    run()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    sys.flip(false)
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('a stored choice wins over the system and ignores system changes', () => {
    localStorage.setItem(APPEARANCE_KEY, 'light')
    const sys = mockSystem(true)
    run()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    sys.flip(true)
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('a stored dark choice applies on a light system', () => {
    localStorage.setItem(APPEARANCE_KEY, 'dark')
    mockSystem(false)
    run()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
