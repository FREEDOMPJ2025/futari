// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TITLE_FONT_CSS } from '../lib/i18n/TitleFontLoader'
import titleFont from '../lib/i18n/title-font.json'
import { hashedFileName, isStaleTitleFontFile, TITLE_FACE_BUDGET_BYTES } from '../scripts/lib/title-font-files'

const css = titleFont.css
const root = new URL('../', import.meta.url)
const fontDir = new URL('public/fonts/noto-sans-tc-title/', root)
const weights = [800, 900]
const oldNames = [['title', 'css'], ...weights.map((weight) => [`NotoSansTC-${weight}`, 'woff2'])]
  .map((parts) => parts.join('.'))

function sha256Prefix(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 8)
}

describe('content-hashed zh-TW title subset (#1661)', () => {
  it('loads the stylesheet named by the hash of its bytes', () => {
    expect(css).toMatch(/^title\.[0-9a-f]{8}\.css$/)
    const bytes = readFileSync(new URL(css, fontDir))
    expect(css).toBe(`title.${sha256Prefix(bytes)}.css`)
    expect(TITLE_FONT_CSS).toBe('/fonts/noto-sans-tc-title/' + css)
  })

  it('ships exactly two faces with content-hashed URLs and no leftover files', () => {
    const styleSheet = readFileSync(new URL(css, fontDir), 'utf8')
    const faces = [...styleSheet.matchAll(/@font-face\s*\{([^{}]*)\}/g)].map(([, face]) => face)
    expect(faces).toHaveLength(2)
    const names = weights.map((weight) => {
      const face = faces.find((rule) => rule.includes(`font-weight: ${weight};`))
      const name = face?.match(new RegExp(`url\\("\\./(NotoSansTC-${weight}\\.[0-9a-f]{8}\\.woff2)"\\)`))?.[1]
      if (!name) throw new Error(`Missing hashed WOFF2 URL for weight ${weight}`)
      const bytes = readFileSync(new URL(name, fontDir))
      expect(name).toBe(`NotoSansTC-${weight}.${sha256Prefix(bytes)}.woff2`)
      return name
    })
    expect(readdirSync(fontDir).sort()).toEqual(['OFL.txt', 'charset.txt', css, ...names].sort())
  })

  it('keeps legacy filenames out of source files', () => {
    const tracked = execFileSync('git', ['ls-files', '-z', '--', 'app/', 'lib/', 'components/', 'tests/'], {
      cwd: root, encoding: 'utf8',
    })
    const scripts = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'scripts/'], {
      cwd: root, encoding: 'utf8',
    })
    const files = (tracked + scripts).split('\0')
      .filter((file) => file && file !== 'tests/title-font-hash-1661.test.ts' && !file.startsWith('tests/__snapshots__/'))
    const references = files.filter((file) => {
      const source = readFileSync(new URL(file, root), 'utf8')
      return oldNames.some((name) => source.includes(name))
    })
    expect(references).toEqual([])
  })
})

describe('title font file helpers', () => {
  it('derives a stable filename and changes it when one byte changes', () => {
    const name = hashedFileName('title', 'css', Buffer.from('abc'))
    expect(hashedFileName('title', 'css', Buffer.from('abc'))).toBe(name)
    expect(hashedFileName('title', 'css', Buffer.from('abd'))).not.toBe(name)
  })

  it('allows 120 KiB per face', () => {
    expect(TITLE_FACE_BUDGET_BYTES).toBe(120 * 1024)
  })

  it('matches obsolete generated files and preserves current files and metadata', () => {
    const current = new Set(['NotoSansTC-800.12345678.woff2', 'title.12345678.css'])
    const stale = [...oldNames, ...oldNames.map((name) => name.replace('.', '.abcdef12.'))]
    for (const name of stale) {
      expect(isStaleTitleFontFile(name, current), name).toBe(true)
    }
    for (const name of [...current, 'OFL.txt', 'charset.txt', 'title.ABCDEF12.css', 'NotoSansTC-700.abcdef12.woff2']) {
      expect(isStaleTitleFontFile(name, current), name).toBe(false)
    }
  })
})
