import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript'

const REPO_ROOT = process.cwd()
const GLOBALS = 'app/globals.css'
const LANDING = 'app/[locale]/_landing/Landing.tsx'
const ALLOWED_WEIGHTS = new Set([400, 500, 600, 700, 800, 900])

const TAILWIND_WEIGHTS: Record<string, number> = {
  thin: 100,
  extralight: 200,
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
}

function stripCssComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
}

const css = stripCssComments(readFileSync(join(REPO_ROOT, GLOBALS), 'utf8'))

function declaration(block: string, property: string): string | undefined {
  const declarations = [...block.matchAll(new RegExp(`(?:^|[;{])\\s*${property}\\s*:\\s*([^;}]+)`, 'g'))]
  expect(declarations.length, `Duplicate ${property} declaration`).toBeLessThanOrEqual(1)
  return declarations[0]?.[1].trim()
}

function rule(selector: string): string {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((match) => match[1].replace(/\s+/g, '') === selector)
    .map((match) => match[2])
  expect(blocks, `Expected one rule for ${selector}`).toHaveLength(1)
  return blocks[0]
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      return full === join(REPO_ROOT, 'app', 'fonts') ? [] : walk(full)
    }
    return /\.(tsx?|css)$/.test(full) ? [full] : []
  })
}

/** Check every result of a literal or a simple conditional. Unknown
 * expressions fail so a computed weight cannot silently thin a title. */
function weightsInExpression(expr: string): number[] | null {
  const trimmed = expr.trim()
  const value = trimmed.replace(/^(['"])(.*)\1$/, '$2')
  if (/^(inherit|initial|unset)$/.test(value)) return []
  if (value === 'normal') return [400]
  if (value === 'bold') return [700]
  if (/^\d+(?:\.\d+)?$/.test(value)) return [Number(value)]

  const conditional = trimmed.match(/^[^?]+\?([^?:]+):([^?:]+)$/)
  if (!conditional) return null
  const whenTrue = weightsInExpression(conditional[1])
  const whenFalse = weightsInExpression(conditional[2])
  return whenTrue && whenFalse ? [...whenTrue, ...whenFalse] : null
}

interface WeightRequest {
  where: string
  source: string
  weights: number[] | null
}

// Check explicit requests in CSS, JSX and utility classes. The system's
// actual faces vary by platform and the body disables faux bold.
function scanWeights(): WeightRequest[] {
  const files = ['app', 'components', 'lib'].flatMap((dir) => walk(join(REPO_ROOT, dir)))
  const requests: WeightRequest[] = []
  for (const file of files) {
    const raw = readFileSync(file, 'utf8')
    // Font-face descriptors declare available weights, not rendered requests.
    const source = file.endsWith('.css')
      ? stripCssComments(raw).replace(/@font-face\s*\{[^}]*\}/g, (face) => face.replace(/[^\n]/g, ' '))
      : raw
    const rel = relative(REPO_ROOT, file)

    for (const [index, line] of source.split('\n').entries()) {
      const where = `${rel}:${index + 1}`
      for (const match of line.matchAll(/\bfontWeight\s*:\s*([^,}\n]+)/g)) {
        requests.push({ where, source: match[0], weights: weightsInExpression(match[1]) })
      }
      for (const match of line.matchAll(/\bfontWeight\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/g)) {
        requests.push({ where, source: match[0], weights: weightsInExpression(match[1] ?? match[2] ?? match[3]) })
      }
      for (const match of line.matchAll(/(?<![\w-])font-weight\s*:\s*([^;}\]\n]+)/g)) {
        const value = match[1].replace(/\s*!important\s*$/, '')
        requests.push({ where, source: match[0], weights: weightsInExpression(value) })
      }
      for (const match of line.matchAll(
        /(?<![\w-])font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\w-])/g,
      )) {
        requests.push({ where, source: match[0], weights: [TAILWIND_WEIGHTS[match[1]]] })
      }
      for (const match of line.matchAll(/(?<![\w-])font-(?:\[(?:number:)?([^\]]+)\]|\(number:([^)]+)\))/g)) {
        const value = match[1] ?? match[2]
        if (!/^[+-]?(?:\d|\.\d)/.test(value) && !match[0].includes('number:')) continue
        requests.push({ where, source: match[0], weights: weightsInExpression(value) })
      }
    }
  }
  return requests
}

function headingTags(file: string) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const headings: Array<{ tag: string; attributes: string; line: number }> = []
  function visit(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) && /^h[1-6]$/.test(node.tagName.getText(source))) {
      headings.push({
        tag: node.tagName.getText(source),
        attributes: node.attributes.getText(source),
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return headings
}

describe('system typography', () => {
  it('keeps the legacy font tokens on the locale body stack', () => {
    expect(declaration(css, '--font-sans')).toBe('var(--font-locale)')
    for (const token of ['--font-serif', '--font-fraunces', '--font-noto-tc']) {
      expect(declaration(css, token), token).toBe('var(--font-sans)')
    }
  })

  it('keeps explicit heading weights at 900 across app and shared components', () => {
    const lightHeadings = ['app', 'components']
      .flatMap((dir) => walk(join(REPO_ROOT, dir)))
      .filter((file) => file.endsWith('.tsx'))
      .flatMap((file) => headingTags(file).flatMap(({ tag, attributes, line }) => {
        const utilities = [...attributes.matchAll(/\bfont-(normal|medium|semibold|bold|extrabold|black)\b/g)]
        const inline = attributes.match(/\bfontWeight:\s*([^,}]+)/)
        const weights = utilities.map((match) => TAILWIND_WEIGHTS[match[1]])
        const inlineWeights = inline ? weightsInExpression(inline[1]) : []
        return inlineWeights === null || [...weights, ...inlineWeights].some((weight) => weight !== 900)
          ? [`${relative(REPO_ROOT, file)}:${line} <${tag}>`]
          : []
      }))
    expect(lightHeadings, lightHeadings.join('\n')).toEqual([])
  })

  it('requests 900 on the dashboard h1 and the confirmation modal title', () => {
    const dashboard = headingTags('app/(dashboard)/dashboard/_components/BrandHeader.tsx')
    expect(dashboard.find(({ tag }) => tag === 'h1')?.attributes).toMatch(/\bfont-black\b/)
    const confirmModal = headingTags('app/(dashboard)/_components/ConfirmModal.tsx')
    expect(confirmModal.find(({ tag }) => tag === 'h2')?.attributes).toMatch(/\bfontWeight:\s*900\s*[,}]/)
  })

  it('sets body to medium and disables faux bold', () => {
    const body = rule('body')
    expect(declaration(body, 'font-family')).toBe('var(--font-sans)')
    expect(declaration(body, 'font-weight')).toBe('500')
    expect(declaration(body, 'font-synthesis-weight')).toBe('none')
    expect(declaration(body, 'font-synthesis')).toBeUndefined()
  })

  it('requests only evaluable weights in the 400–900 scale', () => {
    const requests = scanWeights()
    expect(requests.length).toBeGreaterThan(20)
    const invalid = requests.flatMap(({ where, source, weights }) => {
      if (weights === null) return [`${where} — ${source} (use literal weights so this test can check them)`]
      if (weights.some((weight) => !ALLOWED_WEIGHTS.has(weight))) {
        return [`${where} — ${source} (allowed weights: ${[...ALLOWED_WEIGHTS].join('/')})`]
      }
      return []
    })
    expect(invalid, invalid.join('\n')).toEqual([])
  })

  it('keeps the CJK title overrides and landing hero heavy', () => {
    for (const selector of ['.cjk-h:is(:lang(zh),:lang(ja))', ':is(h1,h2,h3).font-serif:is(:lang(zh),:lang(ja))']) {
      expect(Number(declaration(rule(selector), 'font-weight')), selector).toBeGreaterThanOrEqual(800)
    }
    const landing = readFileSync(join(REPO_ROOT, LANDING), 'utf8')
    const hero = landing.match(/<h1\b[^>]*>/)?.[0]
    const tagline = landing.match(/className="([^"]*\btext-display-tagline\b[^"]*)"/)?.[1]
    const wordmark = landing.match(/<p\b[^>]*\btext-display-wordmark\b[^>]*>/)?.[0]
    expect(Number(hero?.match(/\bfontWeight:\s*(\d+)\s*[,}]/)?.[1]), 'Landing hero h1').toBe(900)
    expect(Number(wordmark?.match(/\bfontWeight:\s*(\d+)\s*[,}]/)?.[1]), 'Landing mobile wordmark').toBe(900)
    expect(tagline?.match(/\bfont-(?:normal|medium|semibold|bold|extrabold|black)\b/g)).toEqual(['font-black'])
    expect(landing.match(/<dt\b[^>]*\blanding-faq-title\b[^>]*>/)?.[0]).toMatch(/\bfont-black\b/)
  })

  it('preserves the even-px size tokens in DESIGN.md', () => {
    const sizes = {
      '--fs-xs': '12px',
      '--fs-sm': '14px',
      '--fs-base': '16px',
      '--fs-title': '22px',
      '--fs-page': '26px',
      '--text-title': '22px',
      '--text-page': '26px',
      '--text-amount-fluid': 'clamp(40px, 12vw, 56px)',
      '--text-display-wordmark': 'clamp(56px, 14vw, 84px)',
      '--text-display-tagline': 'clamp(34px, 9vw, 56px)',
      '--text-display-tagline-lg': 'clamp(56px, 8vw, 96px)',
    }
    for (const [token, value] of Object.entries(sizes)) {
      expect(declaration(css, token)?.replace(/\s+/g, ''), token).toBe(value.replace(/\s+/g, ''))
    }
  })
})
