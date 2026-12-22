// From the repo root on macOS with the playwright-cli wrapper on PATH:
//   node scripts/check-latin-weights.mjs [--css <path>] [--family <name>] [--expect all|500-600]
// Defaults to app/globals.css and Avenir Next. Arial defaults to the 500-600 comparison.
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const scratch = '/tmp/futari1661'
const weights = [500, 600, 900]
const viewports = [500, 600, 900]
const probe = 'Futari 0123456789 Hamburgefonstiv'

function playwright(...args) {
  const result = spawnSync('playwright-cli', ['-s=futari-1661', ...args], {
    cwd: scratch,
    encoding: 'utf8',
  })
  if (result.error) throw result.error
  if (result.status !== 0 || /^### Error\b/m.test(result.stdout)) {
    throw new Error(
      'playwright-cli ' + args[0] + ' failed (' + (result.signal ?? 'exit ' + result.status) + ')\n' +
      (result.stdout + result.stderr).trim(),
    )
  }
  return result.stdout
}

async function measure(page, html, viewports, weights) {
  await page.setContent(html)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument')
  const rows = []
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport, height: 600 })
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const samples = []
    for (const weight of weights) {
      const selector = '#weight-' + weight
      const width = await page.locator(selector).evaluate((span) => span.getBoundingClientRect().width)
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
      samples.push({ weight, width, fonts: fonts.map(({ postScriptName }) => postScriptName) })
    }
    rows.push({ viewport, samples })
  }
  return rows
}

function main() {
  const { values } = parseArgs({
    options: {
      css: { type: 'string', default: 'app/globals.css' },
      family: { type: 'string', default: 'Avenir Next' },
      expect: { type: 'string' },
    },
  })
  const expectation = values.expect ?? (values.family.toLowerCase() === 'arial' ? '500-600' : 'all')
  if (!['all', '500-600'].includes(expectation)) throw new Error('Use --expect all or --expect 500-600.')

  const css = readFileSync(values.css, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}/gi)]
    .map(([face]) => face)
    .filter((face) => /\blocal\s*\(/i.test(face))
  const root = css.match(/:root\s*,\s*html:lang\(en\)\s*\{([^}]*)\}/)?.[1]
  const stack = root?.match(/(?:^|;)\s*--font-locale\s*:\s*([^;]+)/)?.[1]
  if (!stack) throw new Error('Missing --font-locale in :root, html:lang(en) in ' + values.css)

  const family = values.family.replace(/["'\\<\r\n]/g, (char) => '\\' + char.codePointAt(0).toString(16) + ' ')
  const style = [
    ...faces,
    'body { font-synthesis-weight: none; }',
    'span { display: inline-block; white-space: nowrap; font-size: 48px; font-family: ' + stack + '; }',
  ].join('\n')
    // local() matches full font names, not families: try "<family>" and "<family> Regular".
    .replaceAll('local("Segoe UI")', () => 'local("' + family + '"),local("' + family + ' Regular")')
    .replaceAll('Segoe UI', () => family)
  const spans = weights.map((weight) =>
    '<div><span id="weight-' + weight + '" style="font-weight:' + weight + '">' + probe + '</span></div>',
  ).join('')
  const html = '<!doctype html><html lang="en"><style>' + style + '</style><body>' + spans + '</body></html>'
  const args = [html, viewports, weights].map((arg) => JSON.stringify(arg)).join(', ')

  mkdirSync(scratch, { recursive: true })
  try {
    playwright('open', 'about:blank', '--browser=chromium')
    const output = playwright('run-code', 'async (page) => (' + measure.toString() + ')(page, ' + args + ')')
    const result = output.match(/^### Result\r?\n([^\r\n]+)/m)?.[1]
    if (!result) throw new Error('No measurements in playwright-cli output:\n' + output.trim())
    const rows = JSON.parse(result)

    console.log(values.css + ' · ' + values.family)
    console.table(rows.map(({ viewport, samples }) => ({
      'Viewport (px)': viewport,
      ...Object.fromEntries(samples.map(({ weight, width }) => [weight + ' width (px)', width])),
    })))
    for (const weight of weights) {
      const names = new Set(rows.flatMap(({ samples }) =>
        samples.filter((sample) => sample.weight === weight).flatMap(({ fonts }) => fonts),
      ))
      console.log(weight + ' PostScript names: ' + [...names].join(', '))
    }

    const required = expectation === 'all' ? weights : [500, 600]
    if (expectation === '500-600') console.log('Only weights 500 and 600 must differ in 500-600 mode.')
    const failures = rows.filter(({ samples }) => {
      const widths = samples.filter(({ weight }) => required.includes(weight)).map(({ width }) => width)
      return new Set(widths).size !== required.length
    })
    if (failures.length) {
      console.error('Expected distinct widths at weights ' + required.join(', ') +
        ' for viewport widths ' + failures.map(({ viewport }) => viewport).join(', ') + ' px.')
      process.exitCode = 1
    }
  } finally {
    try {
      playwright('close')
    } catch (error) {
      console.error(error.message)
      process.exitCode = 1
    }
  }
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
