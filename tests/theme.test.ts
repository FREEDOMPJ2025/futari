import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyThemeToDocument, parseThemePreference, THEME_COLORS, writeThemeCookie } from '@/lib/theme'

afterEach(() => {
  vi.restoreAllMocks()
  applyThemeToDocument('system')
  document.head.querySelectorAll('meta[name="theme-color"]').forEach((tag) => tag.remove())
})

describe('theme preference', () => {
  it.each([
    ['light', 'light'], ['dark', 'dark'], ['system', 'system'],
    [undefined, 'system'], [null, 'system'], ['', 'system'], ['DARK', 'system'],
  ])('parses %s as %s', (value, expected) => {
    expect(parseThemePreference(value)).toBe(expected)
  })

  it('writes a one-year first-party cookie and expires it for system', () => {
    const set = vi.spyOn(document, 'cookie', 'set')
    writeThemeCookie('dark')
    expect(set).toHaveBeenLastCalledWith('futari_theme=dark; Max-Age=31536000; Path=/; SameSite=Lax')
    writeThemeCookie('system')
    expect(set).toHaveBeenLastCalledWith('futari_theme=; Max-Age=0; Path=/; SameSite=Lax')
  })

  it('keeps both browser chrome colors explicit, then restores their system media values', () => {
    const tags = (['light', 'dark'] as const).map((mode) => {
      const tag = document.createElement('meta')
      tag.name = 'theme-color'
      tag.media = `(prefers-color-scheme: ${mode})`
      document.head.append(tag)
      return tag
    })
    for (const mode of ['dark', 'light'] as const) {
      applyThemeToDocument(mode)
      expect(document.documentElement.dataset.theme).toBe(mode)
      expect(tags.map((tag) => tag.content)).toEqual([THEME_COLORS[mode], THEME_COLORS[mode]])
    }
    applyThemeToDocument('system')
    expect(document.documentElement).not.toHaveAttribute('data-theme')
    expect(tags.map((tag) => tag.content)).toEqual([THEME_COLORS.light, THEME_COLORS.dark])
  })

  it('falls back to the current system scheme for the single media-less tag the server renders for an explicit choice', () => {
    const tag = document.createElement('meta')
    tag.name = 'theme-color'
    tag.content = THEME_COLORS.dark
    document.head.append(tag)
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: !query.includes('dark'), media: query }))
    applyThemeToDocument('system')
    expect(tag.content).toBe(THEME_COLORS.light)
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('dark'), media: query }))
    applyThemeToDocument('system')
    expect(tag.content).toBe(THEME_COLORS.dark)
    vi.unstubAllGlobals()
  })
})
