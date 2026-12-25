import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import postcss, { type Container } from 'postcss'
import { THEME_COLORS } from '@/lib/theme'

const css = postcss.parse(readFileSync('app/globals.css', 'utf8'))

function declarations(container: Container, selector: string) {
  const rule = container.nodes?.find((node) => node.type === 'rule' && node.selector === selector)
  if (!rule || rule.type !== 'rule') throw new Error(`Missing CSS rule: ${selector}`)
  return Object.fromEntries(rule.nodes.flatMap((node) => node.type === 'decl' ? [[node.prop, node.value]] : []))
}

const light = declarations(css, ':root')
const darkOverrides = declarations(css, ':root[data-theme="dark"]')
const dark = { ...light, ...darkOverrides }

type RGB = [number, number, number]
type Color = { rgb: RGB; alpha: number }

function blend(a: RGB, b: RGB, weight: number): RGB {
  return [0, 1, 2].map((channel) => a[channel] * weight + b[channel] * (1 - weight)) as RGB
}

function resolve(tokens: Record<string, string>, value: string): Color {
  if (value in tokens) return resolve(tokens, tokens[value])
  const alias = value.match(/^var\((--[\w-]+)\)$/)
  if (alias) return resolve(tokens, alias[1])

  // The palette uses sRGB mixes with two colors and one explicit weight.
  const mix = value.match(/^color-mix\(in srgb, (\S+) (\d+)%, (\S+)\)$/)
  if (mix) {
    const a = resolve(tokens, mix[1])
    const b = resolve(tokens, mix[3])
    const weight = Number(mix[2]) / 100
    const alpha = a.alpha * weight + b.alpha * (1 - weight)
    return { rgb: alpha ? blend(a.rgb, b.rgb, a.alpha * weight / alpha) : [0, 0, 0], alpha }
  }

  const rgba = value.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/)
  if (rgba) {
    return { rgb: [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])], alpha: Number(rgba[4]) }
  }

  if (value === 'transparent') return { rgb: [0, 0, 0], alpha: 0 }
  if (value === 'black') return { rgb: [0, 0, 0], alpha: 1 }
  if (value === 'white') return { rgb: [255, 255, 255], alpha: 1 }
  if (/^#[\da-f]{6}$/i.test(value)) {
    return { rgb: [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as RGB, alpha: 1 }
  }
  throw new Error(`Cannot resolve palette color: ${value}`)
}

function luminance(rgb: RGB): number {
  const weights = [0.2126, 0.7152, 0.0722]
  return rgb.reduce((sum, channel, i) => {
    const s = channel / 255
    return sum + weights[i] * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
  }, 0)
}

function measure(tokens: Record<string, string>, foreground: string, background: string, base?: string) {
  const fg = resolve(tokens, foreground)
  const bg = resolve(tokens, background)
  const ground = base ? blend(bg.rgb, resolve(tokens, base).rgb, bg.alpha) : bg.rgb
  if (!base && bg.alpha !== 1) throw new Error(`Translucent ground needs a base: ${background}`)
  const a = luminance(blend(fg.rgb, ground, fg.alpha))
  const b = luminance(ground)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

it('uses identical declarations for explicit and system dark mode', () => {
  const media = css.nodes.find((node) => node.type === 'atrule' && node.name === 'media' && node.params === '(prefers-color-scheme: dark)')
  if (!media || media.type !== 'atrule') throw new Error('Missing dark media query')
  expect(declarations(media, ':root:not([data-theme])')).toEqual(darkOverrides)
  expect(darkOverrides['color-scheme']).toBe('dark')
  expect(declarations(css, ':root[data-theme="light"]')['color-scheme']).toBe('light')
})

const textColors = ['--ink', '--ink-2', '--ink-3', '--accent-text', '--credit-text', '--debit-text',
  '--debit-quiet', '--warning', '--expense', '--balance']
const mainGrounds = ['--bg', '--surface', '--surface-alt']
const hintTypes = ['pet', 'child', 'plant', 'house', 'car', 'item']
const hintCardSource = readFileSync('app/(dashboard)/assets/[id]/_components/AibutsuHintCard.tsx', 'utf8')
const monthlyReviewBannerSource = readFileSync('app/(dashboard)/dashboard/_components/MonthlyReviewBanner.tsx', 'utf8')

describe.each([['light', light], ['dark', dark]] as const)('%s palette', (name, tokens) => {
  function check(fg: string, bg: string, minimum: number, base?: string) {
    const ratio = measure(tokens, fg, bg, base)
    expect(ratio, `${fg} / ${bg}${base ? ` over ${base}` : ''}`).toBeGreaterThanOrEqual(minimum)
    return ratio.toFixed(2)
  }

  it('matches the browser theme color to the resolved page background', () => {
    const themeColor = resolve(tokens, THEME_COLORS[name])
    expect(themeColor).toEqual(resolve(tokens, '--bg'))
  })

  it.each(hintTypes)('keeps the %s hint title legible on the card surface', (type) => {
    const accent = hintCardSource.match(new RegExp(`\\b${type}:\\s*\\{\\s*accentColor:\\s*'([^']+)'`))?.[1]
    if (!accent) throw new Error(`Missing hint accent for ${type}`)
    check(accent, '--surface', 4.5)
  })

  it('keeps the monthly review banner text and close icon legible at the tinted end', () => {
    const end = monthlyReviewBannerSource.match(/linear-gradient\(135deg, var\(--surface\) 0%, ([^']+) 100%\)'/)?.[1]
    if (!end) throw new Error('Missing monthly review banner gradient end')
    check('--ink', end, 4.5, '--surface')
    check('--ink-2', end, 4.5, '--surface')
    // The heading shares --ink-3 with the close icon and needs the higher ratio.
    check('--ink-3', end, 4.5, '--surface')
  })

  it('matches the birch contrast figures to two decimals', () => {
    const ground = name === 'light' ? '--washi-ground' : '--washi-sheet2'
    expect(measure(tokens, '--washi-ink', ground).toFixed(2)).toBe(name === 'light' ? '12.25' : '12.26')
    expect(measure(tokens, '--washi-ink-quiet', ground).toFixed(2)).toBe(name === 'light' ? '5.94' : '6.99')
    expect(measure(tokens, '--washi-on-action', '--washi-action').toFixed(2)).toBe(name === 'light' ? '5.19' : '5.22')
  })

  it('meets normal-text AA on the app surfaces and committed ground (#1184)', () => {
    for (const foreground of textColors) {
      for (const background of [...mainGrounds, '--bg-committed']) check(foreground, background, 4.5)
    }
    for (const foreground of ['--ink-3', '--accent-text']) check(foreground, '--accent-soft', 4.5)
  })

  it('meets AA for filled buttons, outlined button text, debit (#1168), and accent (#1197)', () => {
    for (const fill of Object.keys(tokens).filter((token) => /^--btn-.*-bg$/.test(token))) {
      check(fill === '--btn-secondary-bg' ? '--btn-secondary-text' : '--on-fill', fill, 4.5)
      check(fill.replace(/-bg$/, '-text'), fill, 4.5)
    }
    for (const fill of ['--accent', '--debit', '--ink', '--toggle-active-bg']) check('--on-fill', fill, 4.5)
  })

  it('meets graphical AA for field/button boundaries, focus, the FAB, and destructive icons', () => {
    for (const foreground of ['--input-border', '--btn-secondary-border', '--focus-ring-color']) {
      for (const background of [...mainGrounds, '--input-bg']) check(foreground, background, 3)
    }
    check('--focus-ring-color', '--bg-committed', 3)
    check('--accent-fill', '--bg', 3)
    check('--destructive', '--bg', 3)
  })

  it('keeps tinted feedback and pending text legible (#1197, #1864)', () => {
    expect(tokens['--debit-text']).toBe('color-mix(in srgb, var(--destructive) 60%, var(--ink))')
    for (const ground of mainGrounds) {
      check('--debit-text', '--debit-soft', 4.5, ground)
      check('--warning', '--warning-soft', 4.5, ground)
    }
    check('--saving', '--saving-soft', 4.5)
    check('--ink-2', '--hairline', 4.5, '--surface')
    const surface = resolve(tokens, '--surface').rgb
    const hover = luminance(blend(resolve(tokens, '--ink').rgb, surface, 0.03))
    const quiet = luminance(resolve(tokens, '--ink-3').rgb)
    expect((Math.max(hover, quiet) + 0.05) / (Math.min(hover, quiet) + 0.05)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps review badges and income controls legible (#1993)', () => {
    check('--expense', 'color-mix(in srgb, var(--expense) 12%, transparent)', 4.5, '--surface')
    check('--credit-text', '--saving-soft', 4.5)
    check('--ink', '--saving-soft', 4.5)
    check('--on-fill', '--credit-text', 4.5)
    check('--credit-text', 'color-mix(in srgb, var(--washi-glow) 33%, transparent)', 4.5, '--bg')
  })

  it('reports the semantic contrast matrix', () => {
    const matrix = Object.fromEntries([
      ...textColors.map((fg) => [fg, mainGrounds.map((bg) => measure(tokens, fg, bg).toFixed(2)).join(' / ')]),
      ...['--input-border', '--focus-ring-color'].map((fg) =>
        [fg, ['--bg', '--surface', '--input-bg'].map((bg) => measure(tokens, fg, bg).toFixed(2)).join(' / ')]),
      ...['--accent', '--debit', '--ink', '--btn-destructive-bg', '--btn-disabled-bg'].map((bg) =>
        [`--on-fill / ${bg}`, measure(tokens, '--on-fill', bg).toFixed(2)]),
    ])
    console.log(name, matrix)
  })
})

describe('component contrast wiring', () => {
  it('keeps the PhilosophyCards marks at full opacity with the proper text tokens', () => {
    const source = readFileSync('app/onboarding/PhilosophyCards.tsx', 'utf8')
    const eyebrow = source.match(/<p\b[^>]*>\s*\{pad\(index \+ 1\)\}[^<]*\{card\.eyebrow\}/)?.[0]
    const payday = source.match(/<div\b[^>]*>\s*\{props\.copy\.paydayMark\}/)?.[0]
    expect(eyebrow).toContain('${TEXT[tone]}')
    expect(payday).toContain('text-ink-2')
    expect(eyebrow).not.toMatch(/opacity-/)
    expect(payday).not.toMatch(/opacity-/)
    expect(source).toMatch(/const TEXT:[^\n]*credit: 'text-credit-text'/)
    expect(source).toMatch(/const TEXT:[^\n]*accent: 'text-accent-text'/)
    expect(source).toMatch(/<em\b[^>]*className="italic text-accent-text"/)
    expect(source).toMatch(/linear-gradient\(180deg, var\(--bg\) 0%, var\(--bg\) 38%, var\(--accent-soft\) 38%/)
  })

  it('keeps the pending CompactRow fully opaque (#1864)', () => {
    const source = readFileSync('app/(dashboard)/dashboard/_components/CompactRow.tsx', 'utf8')
      .replace(/\/\/.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
    expect(source).not.toMatch(/opacity/)
    expect(source).toContain('hover:bg-ink/3')
  })
})
