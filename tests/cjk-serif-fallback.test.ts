import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'

const globalsCss = readFileSync('app/globals.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const titleDir = 'public/fonts/noto-sans-tc-title'

function declarations(selector: string) {
  const rule = [...globalsCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .find(([, selectors]) => selectors.replace(/\s+/g, '') === selector)
  if (!rule) throw new Error(`No rule for ${selector} in app/globals.css`)
  return Object.fromEntries([...rule[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)]
    .map(([, property, value]) => [property, value.trim()]))
}

function localeStacks(locale: string) {
  const tokens = {
    ...declarations('@themeinline'),
    ...declarations(':root,html:lang(en)'),
    ...(locale === 'en' ? {} : declarations(`html:lang(${locale})`)),
  }
  function resolve(token: string): string {
    if (!(token in tokens)) throw new Error(`Missing ${token} for ${locale}`)
    return tokens[token].replace(/var\((--[\w-]+)\)/g, (_, variable) => resolve(variable))
  }
  function families(token: string) {
    return resolve(token).split(',').map((family) => family.trim().replace(/^(['"])(.*)\1$/, '$2'))
  }
  return { body: families('--font-sans'), title: families('--font-title') }
}

describe('live locale typography', () => {
  it('uses a title-only subset before the Traditional Chinese fallbacks', () => {
    const fallbacks = [
      'PingFang TC', 'Noto Sans CJK TC', 'Noto Sans TC',
      'Source Han Sans TC', 'Microsoft JhengHei', 'sans-serif',
    ]
    expect(localeStacks('zh-TW')).toEqual({
      body: ['Futari System Latin', ...fallbacks],
      title: ['Noto Sans TC Title', ...fallbacks],
    })
  })

  it.each([
    ['zh-CN', [
      'Futari System Latin', 'PingFang SC', 'Noto Sans CJK SC', 'Noto Sans SC',
      'Source Han Sans SC', 'Microsoft YaHei', 'sans-serif',
    ]],
    ['ja', [
      'Futari System Latin', 'Hiragino Sans', 'Hiragino Kaku Gothic ProN',
      'Yu Gothic', 'YuGothic', 'Meiryo', 'Noto Sans CJK JP', 'Noto Sans JP',
      'Source Han Sans JP', 'sans-serif',
    ]],
    ['en', [
      'Futari System Latin', '-apple-system', 'BlinkMacSystemFont',
      'SF Pro Text', 'SF Pro Display', 'Segoe UI', 'system-ui', 'sans-serif',
    ]],
  ] as const)('uses only the ordered %s system families for body and titles', (locale, families) => {
    expect(localeStacks(locale)).toEqual({ body: families, title: families })
  })

  it('limits the local Latin face to its Unicode range and applies the title stack above utilities', () => {
    const latin = globalsCss.match(/@font-face\s*\{[^}]*"Futari System Latin"[^}]*\}/)?.[0]
    expect(latin).toContain('unicode-range:U+0000-00FF,')
    expect(latin).not.toContain('url(')
    expect(Buffer.byteLength(latin!)).toBeLessThan(400)
    expect(globalsCss).toMatch(/\nh1,h2,h3,h4,h5,h6,\.cjk-h,\.landing-faq-title\{font-family:var\(--font-title\)\}/)
  })

  it('ships two small swap faces outside the shared stylesheet', () => {
    expect(globalsCss).not.toContain('/fonts/noto-sans-tc-title/')
    const titleCss = readFileSync(`${titleDir}/title.css`, 'utf8')
    const faces = [...titleCss.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, face]) => face)
    expect(faces).toHaveLength(2)
    for (const weight of [800, 900]) {
      const face = faces.find((rule) => rule.includes(`font-weight: ${weight};`))
      expect(face).toContain('font-family: "Noto Sans TC Title";')
      expect(face).toContain('font-display: swap;')
      expect(face).toContain(`url("./NotoSansTC-${weight}.woff2")`)
      expect(statSync(`${titleDir}/NotoSansTC-${weight}.woff2`).size).toBeLessThanOrEqual(80 * 1024)
    }
  })

  it('loads the title stylesheet asynchronously on zh-TW brand and dashboard pages', () => {
    for (const file of ['app/[locale]/layout.tsx', 'app/(dashboard)/layout.tsx']) {
      const source = readFileSync(file, 'utf8')
      expect(source, file).toMatch(/locale === 'zh-TW'[\s\S]*?rel="preload" as="style" href="\/fonts\/noto-sans-tc-title\/title\.css" onload=/)
      expect(source, file).toContain('<noscript><link rel="stylesheet" href="/fonts/noto-sans-tc-title/title.css">')
      expect(source, file).not.toMatch(/as\s*[:=]\s*['"]font['"]|NotoSansTC-\d+\.woff2/)
    }
  })

  it('keeps Fraunces imports and preloads out of every layout', () => {
    const layouts = readdirSync('app', { recursive: true })
      .map((file) => file.toString())
      .filter((file) => /(?:^|\/)layout\.tsx?$/.test(file))
    expect(layouts).toContain('layout.tsx')
    for (const file of layouts) {
      const source = readFileSync(`app/${file}`, 'utf8')
      expect(source, file).not.toMatch(/fraunces\.css|\/fonts\/fraunces\//i)
    }
  })

  it('sets CJK heading weight (900), default line-height, and line-breaking in globals.css without overriding utilities', () => {
    expect(globalsCss).toMatch(
      /@layer base\{:is\(h1,h2,h3\)\.font-serif:is\(:lang\(zh\),:lang\(ja\)\)\{font-weight:900;line-height:1\.35\}\}/,
    )
    expect(globalsCss).toMatch(
      /:is\(\.brand,\.font-serif,\.cjk-h\):is\(:lang\(zh\),:lang\(ja\)\)\{line-break:strict;word-break:auto-phrase;font-synthesis-style:none\}/,
    )
  })

  // These display titles opt into unlayered CJK leading with .cjk-h.
  it('applies the CJK heading rule to display titles via unlayered .cjk-h', () => {
    expect(globalsCss).toMatch(/\n\.cjk-h:is\(:lang\(zh\),:lang\(ja\)\)\{font-weight:900;line-height:1\.35\}/)
    // The landing h1 and its single tagline span keep 1.15 (#1859 round 3).
    expect(globalsCss).toMatch(/\n\.cjk-d:is\(:lang\(zh\),:lang\(ja\)\)\{line-height:1\.15\}/)
    expect(globalsCss.indexOf('.cjk-d:is(')).toBeGreaterThan(globalsCss.indexOf('.cjk-h:is('))
    const uses: Array<[string, number]> = [
      ['app/[locale]/_landing/Landing.tsx', 5],
      ['app/(dashboard)/dashboard/_components/WelcomeSoloCard.tsx', 1],
      ['app/(dashboard)/dashboard/_components/AndroidBetaInviteCard.tsx', 1],
      ['app/(dashboard)/dashboard/_components/PartnerLeftCard.tsx', 1],
      ['app/(dashboard)/dashboard/_components/ActiveTripBanner.tsx', 1],
    ]
    for (const [file, n] of uses) {
      const src = readFileSync(file, 'utf8')
      expect(src.match(/className="cjk-h /g)?.length, file).toBe(n)
    }
    // The landing tagline's weight and 1.15 moved from inline style to classes so
    // CJK and English share one title weight (#1661).
    const landing = readFileSync('app/[locale]/_landing/Landing.tsx', 'utf8')
    expect(landing).toContain('text-display-tagline font-black leading-[1.15]')
    expect(landing.match(/cjk-d /g)?.length).toBe(2)
  })
})
