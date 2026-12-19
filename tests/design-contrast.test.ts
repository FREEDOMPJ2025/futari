import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * #1198 / #1660 — "which ink is legible on which ground" has, until now, lived only
 * as a code comment (`app/globals.css:14-16`, `:28-31`). A comment can drift:
 * someone re-lightens `--ink-3` for a different reason six months from now,
 * ships it, `tsc`/Tailwind/ESLint all pass, and the only trace that it used
 * to be AA-compliant is prose nobody re-reads at review time. This test
 * turns the claim into an assertion by parsing the actual palette out of
 * `app/globals.css`, implementing WCAG 2.x contrast math directly (no
 * dependency — this is exactly the kind of thing every color library gets
 * subtly wrong in a different way), and checking every ink/ground pairing
 * the design system leans on.
 *
 * Three value forms appear in the palette and all three have to be resolved
 * before contrast can be measured:
 *   - plain hex                                  (--ink: #3A2419)
 *   - rgba(...)                                   (--debit-soft: rgba(...))
 *     — composited over its ground before measuring, since a translucent
 *       tint has no contrast ratio of its own.
 *   - color-mix(in srgb, var(--a) N%, var(--b))   (--debit-text, --debit-quiet)
 *     — resolved recursively (its ingredients may themselves be var()s) and
 *       blended in sRGB, matching what `in srgb` actually means.
 *
 * Known-bad pairings (#1184, #1168, #1197) are encoded as PASSING assertions
 * on the current (still-broken) ratio, each named with its issue number —
 * not `it.fails` / `.skip`. Rationale: a skipped test is invisible in a
 * normal run and a red `it.fails` looks identical to accidental breakage in
 * CI output; a passing assertion on the *documented* bad number means the
 * suite only goes red the day someone actually changes the ratio (fixing it,
 * or making it worse) — at which point the failure is the prompt to update
 * this file deliberately, with the issue re-checked for closure. This is the
 * same shape as `reduced-motion.test.ts`'s existing-behavior assertions.
 */

const REPO_ROOT = process.cwd()
const css = readFileSync(join(REPO_ROOT, 'app/globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

// ---------------------------------------------------------------------------
// WCAG 2.x contrast math — pure functions, no dependencies.
// ---------------------------------------------------------------------------

type RGB = { r: number; g: number; b: number; a: number }

function srgbToLinear(c: number): number {
  const cs = c / 255
  return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4)
}

function relativeLuminance({ r, g, b }: RGB): number {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
}

function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Composite a (possibly translucent) color over an opaque ground. */
function compositeOver(fg: RGB, ground: RGB): RGB {
  const a = fg.a
  return {
    r: fg.r * a + ground.r * (1 - a),
    g: fg.g * a + ground.g * (1 - a),
    b: fg.b * a + ground.b * (1 - a),
    a: 1,
  }
}

function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return { r, g, b, a: 1 }
}

// ---------------------------------------------------------------------------
// Palette parsing — resolve --name to an RGB(a), recursively through var()
// and color-mix(), by reading the actual definitions out of globals.css.
// ---------------------------------------------------------------------------

/** Declarations of one rule block, found by its selector. Brace-matched, so
 *  nested `color-mix(...)` parentheses and the many other rules in the file
 *  cannot leak in. */
function blockDeclarations(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`design-contrast test: no "${selector}" block in globals.css`)
  const open = css.indexOf('{', start)
  let depth = 0
  let end = open
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) {
      end = i
      break
    }
  }
  const out: Record<string, string> = {}
  for (const m of css.slice(open + 1, end).matchAll(/(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}

export type Theme = 'light' | 'dark'
const LIGHT = blockDeclarations(':root')
const DARK = { ...LIGHT, ...blockDeclarations(':root[data-theme="dark"]') }
const RAW_BY_THEME: Record<Theme, Record<string, string>> = { light: LIGHT, dark: DARK }

let RAW: Record<string, string> = LIGHT
const resolveCache = new Map<string, RGB>()

/** Everything below resolves against one theme at a time: dark is not derived
 *  from light, it is the light set with the dark block laid over it, exactly
 *  what the browser does for :root[data-theme="dark"]. */
function useTheme(theme: Theme) {
  RAW = RAW_BY_THEME[theme]
  resolveCache.clear()
}

function resolve(name: string): RGB {
  const key = name
  if (resolveCache.has(key)) return resolveCache.get(key)!
  const raw = RAW[name]
  if (!raw) throw new Error(`design-contrast test: no definition found for ${name} — palette parsing is out of date`)
  const rgb = resolveValue(raw)
  resolveCache.set(key, rgb)
  return rgb
}

function resolveValue(value: string): RGB {
  value = value.trim()

  // var(--name) or var(--name, fallback) — resolve the referenced property;
  // every token this suite touches is defined, so the fallback branch is not
  // needed for these specific pairings.
  const varMatch = value.match(/^var\(\s*(--[a-zA-Z0-9-]+)/)
  if (varMatch) return resolve(varMatch[1])

  // color-mix(in srgb, A N%, B [M%])
  const mixMatch = value.match(/^color-mix\(\s*in\s+srgb\s*,\s*(.+)\)$/)
  if (mixMatch) {
    const parts = splitTopLevelCommas(mixMatch[1])
    if (parts.length !== 2) throw new Error(`unexpected color-mix arity in: ${value}`)
    const [aPart, bPart] = parts
    const aPctMatch = aPart.trim().match(/^(.+?)\s+(\d+(?:\.\d+)?)%$/)
    const bPctMatch = bPart.trim().match(/^(.+?)\s+(\d+(?:\.\d+)?)%$/)
    const aColorStr = aPctMatch ? aPctMatch[1] : aPart.trim()
    const bColorStr = bPctMatch ? bPctMatch[1] : bPart.trim()
    let aPct: number
    let bPct: number
    if (aPctMatch && bPctMatch) {
      aPct = parseFloat(aPctMatch[2])
      bPct = parseFloat(bPctMatch[2])
    } else if (aPctMatch) {
      aPct = parseFloat(aPctMatch[2])
      bPct = 100 - aPct
    } else if (bPctMatch) {
      bPct = parseFloat(bPctMatch[2])
      aPct = 100 - bPct
    } else {
      aPct = 50
      bPct = 50
    }
    const aColor = resolveValue(aColorStr)
    const bColor = resolveValue(bColorStr === 'transparent' ? 'rgba(0,0,0,0)' : bColorStr)
    const wa = aPct / (aPct + bPct)
    const wb = bPct / (aPct + bPct)
    return {
      r: aColor.r * wa + bColor.r * wb,
      g: aColor.g * wa + bColor.g * wb,
      b: aColor.b * wa + bColor.b * wb,
      a: aColor.a * wa + bColor.a * wb,
    }
  }

  // rgba(r, g, b, a) / rgb(r, g, b)
  const rgbaMatch = value.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/)
  if (rgbaMatch) {
    return {
      r: parseFloat(rgbaMatch[1]),
      g: parseFloat(rgbaMatch[2]),
      b: parseFloat(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
    }
  }

  // named 'white' / '#fff' etc.
  if (value === 'white') return { r: 255, g: 255, b: 255, a: 1 }
  if (value === 'black') return { r: 0, g: 0, b: 0, a: 1 }
  if (value === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }

  // plain hex
  if (/^#[0-9a-fA-F]{3,8}$/.test(value)) return hexToRgb(value)

  throw new Error(`design-contrast test: cannot resolve color value: "${value}"`)
}

function splitTopLevelCommas(s: string): string[] {
  const out: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      out.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur)
  return out
}

/** Contrast of an ink token against a ground token, compositing the ink over
 *  the ground first (handles translucent tokens like --debit-soft). */
function contrastOf(inkName: string, groundName: string): number {
  const ground = resolve(groundName)
  const inkRaw = resolve(inkName)
  const composited = compositeOver(inkRaw, ground)
  return contrastRatio(composited, ground)
}

const NORMAL_TEXT_MIN = 4.5
const GRAPHICAL_MIN = 3
const THEMES: Theme[] = ['light', 'dark']
const GROUNDS = ['--bg', '--bg-committed', '--surface', '--surface-alt']
const TEXT_TOKENS = ['--ink', '--ink-2', '--ink-3', '--credit-text', '--debit-text', '--debit-quiet', '--balance-text', '--accent-text', '--warning']

const hexOf = (name: string) => {
  const { r, g, b } = resolve(name)
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()
}

// The kit (the-mild-bunch-kit, Support/Palette.swift @ main) is the source of
// truth for these. A token drifting from it fails here instead of shipping.
const KIT: Record<Theme, Record<string, string>> = {
  light: {
    '--bg': '#F4EFE6', '--surface': '#FFFCF6', '--ink': '#161616', '--ink-2': '#5E5850',
    '--pro': '#F0643F', '--pro-soft': '#FBD8CB', '--con': '#3A5BD9', '--con-soft': '#D8DFFA',
    '--accent-fill': '#161616', '--on-fill': '#F4EFE6', '--surface-alt': '#E8E0D2',
    '--sun': '#F4C23C', '--mint': '#2E9E5E', '--lilac': '#A64CA6',
  },
  dark: {
    '--bg': '#141414', '--surface': '#232220', '--ink': '#F4EFE6', '--ink-2': '#A9A39A',
    '--pro': '#FF7650', '--pro-soft': '#4A2418', '--con': '#6F8BFF', '--con-soft': '#1F2750',
    '--accent-fill': '#F4EFE6', '--on-fill': '#161616', '--surface-alt': '#302E2A',
    '--sun': '#FFD04F', '--mint': '#45C27B', '--lilac': '#C76BC7',
  },
}

describe('design-contrast — math sanity check', () => {
  it('black on white is 21:1 and a colour on itself is 1:1', () => {
    expect(contrastRatio(hexToRgb('#000000'), hexToRgb('#FFFFFF'))).toBeCloseTo(21, 5)
    expect(contrastRatio(hexToRgb('#F4EFE6'), hexToRgb('#F4EFE6'))).toBeCloseTo(1, 5)
  })
})

for (const theme of THEMES) {
  describe(`design-contrast [${theme}] — kit values`, () => {
    it.each(Object.entries(KIT[theme]))('%s equals the kit value %s', (name, hex) => {
      useTheme(theme)
      expect(hexOf(name)).toBe(hex)
    })

    it('hairline is the ink colour at 14% (kit)', () => {
      useTheme(theme)
      const h = resolve('--hairline')
      const ink = resolve('--ink')
      expect(h.a).toBeCloseTo(0.14, 5)
      expect([h.r, h.g, h.b]).toEqual([ink.r, ink.g, ink.b])
    })

    it('--ink-3 is the same colour as --ink-2 (the kit has two text levels)', () => {
      useTheme(theme)
      expect(hexOf('--ink-3')).toBe(hexOf('--ink-2'))
    })
  })

  describe(`design-contrast [${theme}] — text clears WCAG AA (4.5:1) on every ground`, () => {
    const matrix: string[] = []
    for (const ink of TEXT_TOKENS) {
      for (const ground of GROUNDS) {
        it(`${ink} on ${ground}`, () => {
          useTheme(theme)
          const ratio = contrastOf(ink, ground)
          matrix.push(`${theme} ${ink} on ${ground} = ${ratio.toFixed(2)}`)
          expect(ratio).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
        })
      }
    }
  })

  describe(`design-contrast [${theme}] — controls and states`, () => {
    it('--on-fill on --accent-fill (primary / FAB button) clears AA', () => {
      useTheme(theme)
      expect(contrastOf('--on-fill', '--accent-fill')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
      expect(contrastOf('--btn-primary-text', '--btn-primary-bg')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
      expect(contrastOf('--btn-accent-text', '--btn-accent-bg')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })

    it('--on-fill on --destructive (delete / log out button) clears AA', () => {
      useTheme(theme)
      expect(contrastOf('--btn-destructive-text', '--btn-destructive-bg')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })

    it('--on-fill on the disabled button fill clears AA', () => {
      useTheme(theme)
      expect(contrastOf('--btn-disabled-text', '--btn-disabled-bg')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })

    it('--destructive and --accent-fill on --bg clear graphical-object AA (3:1)', () => {
      useTheme(theme)
      expect(contrastOf('--destructive', '--bg')).toBeGreaterThanOrEqual(GRAPHICAL_MIN)
      expect(contrastOf('--accent-fill', '--bg')).toBeGreaterThanOrEqual(GRAPHICAL_MIN)
    })

    it('--debit-text on --debit-soft laid over --surface (error surfaces) clears AA', () => {
      useTheme(theme)
      const ground = compositeOver(resolve('--debit-soft'), resolve('--surface'))
      expect(contrastRatio(compositeOver(resolve('--debit-text'), ground), ground)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })

    it('--accent-text on --accent-soft (onboarding card 2 band) clears AA', () => {
      useTheme(theme)
      expect(contrastOf('--accent-text', '--accent-soft')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })

    it('--credit-text on --saving-soft and --warning on --warning-soft over --surface clear AA', () => {
      useTheme(theme)
      expect(contrastOf('--credit-text', '--saving-soft')).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
      const ground = compositeOver(resolve('--warning-soft'), resolve('--surface'))
      expect(contrastRatio(compositeOver(resolve('--warning'), ground), ground)).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })

    it('every money colour is a different colour from the others (#1658: expense ink, income green, owe plum, balance cobalt)', () => {
      useTheme(theme)
      const money = ['--expense', '--credit', '--debit', '--balance'].map(hexOf)
      expect(new Set(money).size).toBe(4)
      expect(hexOf('--expense')).toBe(hexOf('--ink'))
      expect(hexOf('--credit')).toBe(hexOf('--mint'))
      expect(hexOf('--debit')).toBe(hexOf('--lilac'))
      expect(hexOf('--balance')).toBe(hexOf('--con'))
    })
  })

  describe(`design-contrast [${theme}] — category / income / asset chips`, () => {
    for (let n = 1; n <= 10; n++) {
      it(`--cat-${n}-ink on its chip tint (35% of --cat-${n} over --surface) clears AA`, () => {
        useTheme(theme)
        const tint = compositeOver(
          { ...resolveValue(`color-mix(in srgb, var(--cat-${n}) 35%, transparent)`) },
          resolve('--surface'),
        )
        const ratio = contrastRatio(compositeOver(resolve(`--cat-${n}-ink`), tint), tint)
        expect(ratio).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
      })
    }

    it('the ten category hues are all different, and none is a money colour', () => {
      useTheme(theme)
      const hues = Array.from({ length: 10 }, (_, i) => hexOf(`--cat-${i + 1}`))
      expect(new Set(hues).size).toBe(10)
      const money = ['--mint', '--lilac', '--con'].map(hexOf)
      for (const h of hues) expect(money).not.toContain(h)
    })
  })
}

describe('design-contrast — PhilosophyCards text opacity', () => {
  const source = readFileSync(join(REPO_ROOT, 'app/onboarding/PhilosophyCards.tsx'), 'utf8')

  it('keeps the eyebrow and payday mark free of opacity utilities', () => {
    const elements = [
      source.match(/<p\b[^>]*>\s*\{pad\(index \+ 1\)\}[^<]*\{card\.eyebrow\}/)?.[0],
      source.match(/<div\b[^>]*>\s*\{props\.copy\.paydayMark\}/)?.[0],
    ]
    for (const [index, element] of elements.entries()) {
      expect(element).toBeDefined()
      expect(element).toContain(index === 0 ? '${TEXT[tone]}' : 'text-ink-2')
      expect(element).not.toMatch(/opacity-/)
    }
    expect(source).toMatch(/const TEXT:[^\n]*credit: 'text-credit-text'/)
    expect(source).toMatch(/const TEXT:[^\n]*accent: 'text-accent-text'/)
    expect(source).toMatch(/<em\b[^>]*className="italic text-accent-text"/)
    expect(source).toMatch(/linear-gradient\(180deg, var\(--bg\) 0%, var\(--bg\) 38%, var\(--accent-soft\) 38%/)
  })
})

// #1864 — a pending CompactRow no longer fades the whole row with opacity (every line fell under
// 4.5:1). The 待結算 badge is the signal, plus a --ink-3 main amount; each line keeps its token.
describe('design-contrast — #1864 pending CompactRow', () => {
  const rowSource = readFileSync(join(REPO_ROOT, 'app/(dashboard)/dashboard/_components/CompactRow.tsx'), 'utf8')
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')

  it('CompactRow sets no opacity at all, pending or settled', () => {
    expect(rowSource).not.toMatch(/opacity/)
  })

  for (const theme of THEMES) {
    it(`[${theme}] every line of a pending row clears 4.5:1 on --surface`, () => {
      useTheme(theme)
      const surface = resolve('--surface')
      const on = (fg: string, ground: RGB) => contrastRatio(compositeOver(resolve(fg), ground), ground)
      const badgeGround = compositeOver(resolve('--hairline'), surface)
      const inkWash = (a: number) => ({ ...resolve('--ink'), a })
      const pairs: Array<[string, number]> = [
        ['title --ink', on('--ink', surface)],
        ['date/payer --ink-3', on('--ink-3', surface)],
        ['note --ink-2', on('--ink-2', surface)],
        ['main amount --ink-3', on('--ink-3', surface)],
        ['badge --ink on --hairline', on('--ink', badgeGround)],
        ['hover --ink-3', on('--ink-3', compositeOver(inkWash(0.03), surface))],
      ]
      for (const [label, ratio] of pairs) expect(ratio, label).toBeGreaterThanOrEqual(NORMAL_TEXT_MIN)
    })
  }
})
