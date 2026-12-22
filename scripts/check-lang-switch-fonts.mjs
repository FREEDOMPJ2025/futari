// From the repo root with playwright-cli on PATH and a running app:
//   node scripts/check-lang-switch-fonts.mjs --base http://localhost:3000 [--pairs all|<from>:<to>,...]
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { parseArgs } from 'node:util'

const scratch = '/tmp/futari1661'
const locales = ['zh-TW', 'en', 'ja', 'zh-CN']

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

async function measure(page, base, pairs) {
  const heading = 'main h1'
  // The first hero paragraph is visible below the landing page's md breakpoint.
  await page.setViewportSize({ width: 720, height: 900 })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')

  async function sample() {
    const { lang, bodySelector } = await page.evaluate(() => {
      const paragraph = document.querySelector('main p')
      return { lang: document.documentElement.lang, bodySelector: paragraph ? 'main p' : 'body' }
    })
    await page.evaluate(async () => {
      // Flush layout so the font requests for the new content have started.
      document.body.getBoundingClientRect()
      await document.fonts.ready
    })
    const { root } = await cdp.send('DOM.getDocument')

    async function fontsFor(selector) {
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
      if (!nodeId) throw new Error('Missing font probe ' + selector)
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
      return fonts.map(({ familyName, postScriptName, isCustomFont }) =>
        [familyName, postScriptName, isCustomFont].join('/'),
      ).sort()
    }

    return { lang, h1: await fontsFor(heading), body: await fontsFor(bodySelector) }
  }

  async function fullLoad(locale) {
    const response = await page.goto(new URL('/' + locale, base).href)
    if (!response?.ok()) throw new Error('Could not load /' + locale + ' (' + response?.status() + ')')
    await page.locator(heading).waitFor()
  }

  async function waitForLocale(pathname, previousHeading, timeOrigin) {
    await page.waitForURL((url) => url.pathname === pathname)
    await page.waitForFunction(({ heading, previousHeading }) => {
      const text = document.querySelector(heading)?.textContent?.trim()
      return text && text !== previousHeading
    }, { heading, previousHeading })
    if (await page.evaluate(() => performance.timeOrigin) !== timeOrigin) {
      throw new Error('Expected client navigation to ' + pathname + ', but the document reloaded.')
    }
  }

  const rows = []
  for (const [index, [from, to]] of pairs.entries()) {
    await fullLoad(from)
    const sourcePath = new URL(page.url()).pathname
    const sourceHeading = (await page.locator(heading).textContent()).trim()
    const timeOrigin = await page.evaluate(() => performance.timeOrigin)
    // Mirrors localizedHref('/', to). The default locale link points to '/'.
    const targetPath = to === 'zh-TW' ? '/' : '/' + to
    await page.locator('footer a[href="' + targetPath + '"]').click()
    await waitForLocale(targetPath, sourceHeading, timeOrigin)
    const switched = await sample()

    let back
    let forward
    if (index === 0) {
      const targetHeading = (await page.locator(heading).textContent()).trim()
      await page.goBack({ waitUntil: 'commit' })
      await waitForLocale(sourcePath, targetHeading, timeOrigin)
      back = await sample()
      await page.goForward({ waitUntil: 'commit' })
      await waitForLocale(targetPath, sourceHeading, timeOrigin)
      forward = await sample()
    }

    await fullLoad(to)
    const freshTarget = await sample()
    rows.push({ pair: from + ' → ' + to, expected: to, client: switched, fresh: freshTarget })
    if (index === 0) {
      await fullLoad(from)
      rows.push({ pair: to + ' → ' + from + ' (back)', expected: from, client: back, fresh: await sample() })
      rows.push({ pair: from + ' → ' + to + ' (forward)', expected: to, client: forward, fresh: freshTarget })
    }
  }
  return rows
}

function main() {
  const { values } = parseArgs({
    options: { base: { type: 'string' }, pairs: { type: 'string', default: 'all' } },
  })
  if (!values.base) throw new Error('Pass --base http://localhost:3000.')
  const base = new URL(values.base)
  if (!['http:', 'https:'].includes(base.protocol)) throw new Error('--base must be an HTTP(S) URL.')

  const pairs = values.pairs === 'all'
    ? locales.flatMap((from) => locales.filter((to) => to !== from).map((to) => [from, to]))
    : values.pairs.split(',').map((pair) => pair.trim().split(':'))
  if (pairs.some(([from, to, ...rest]) => !locales.includes(from) || !locales.includes(to) || from === to || rest.length)) {
    throw new Error('Use --pairs all or specify distinct locales, for example --pairs zh-TW:en,ja:zh-CN.')
  }

  mkdirSync(scratch, { recursive: true })
  try {
    playwright('open', 'about:blank', '--browser=chromium')
    const args = [base.origin, pairs].map((arg) => JSON.stringify(arg)).join(', ')
    const output = playwright('run-code', 'async (page) => (' + measure.toString() + ')(page, ' + args + ')')
    const result = output.match(/^### Result\r?\n([^\r\n]+)/m)?.[1]
    if (!result) throw new Error('No measurements in playwright-cli output:\n' + output.trim())

    const rows = JSON.parse(result)
    console.table(rows.flatMap(({ pair, expected, client, fresh }) => {
      const matches = client.lang === expected && JSON.stringify(client) === JSON.stringify(fresh)
      if (!matches) process.exitCode = 1
      return [['client', client], ['fresh', fresh]].map(([load, { lang, h1, body }]) => ({
        pair, load, lang, h1: h1.join(', '), body: body.join(', '), result: matches ? 'OK' : 'MISMATCH',
      }))
    }))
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
