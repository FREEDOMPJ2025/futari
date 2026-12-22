/**
 * Build the title faces from the Google Fonts Noto Sans TC [wght] variable TTF.
 * SIL OFL 1.1 license text stays in public/fonts/noto-sans-tc-title/OFL.txt.
 * Install dependencies with `pip install fonttools brotli` (e.g. in a venv).
 * Rerun with `npm run fonts:title-subset`, optionally with `-- --source <ttf>`.
 * To reproduce a historical subset, pass `--chars <charset.txt> --out-dir <dir>`.
 * Output names carry a content hash (NotoSansTC-<weight>.<hash>.woff2, title.<hash>.css) because
 * /fonts/* is served immutable; the default run also writes lib/i18n/title-font.json for the loader
 * and deletes stale generated files.
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { buildTitleFontCss, hashedFileName, isStaleTitleFontFile, TITLE_FACE_BUDGET_BYTES } from './lib/title-font-files.ts'
import { collectTitleCharset, collectTitleCharsByRule } from './lib/zh-tw-title-census.ts'

const sourceUrl = 'https://github.com/google/fonts/raw/main/ofl/notosanstc/NotoSansTC%5Bwght%5D.ttf'
const titleDir = fileURLToPath(new URL('../public/fonts/noto-sans-tc-title/', import.meta.url))
const python = fileURLToPath(new URL('./title-subset.py', import.meta.url))
const { values } = parseArgs({
  options: { source: { type: 'string' }, chars: { type: 'string' }, 'out-dir': { type: 'string' } },
})
if (values.chars && !values['out-dir']) throw new Error('--chars requires --out-dir')

const outDir = values['out-dir'] === undefined ? titleDir : resolve(values['out-dir'])
const scratch = mkdtempSync(join(tmpdir(), 'futari-title-subset-'))
try {
  const source = values.source ? resolve(values.source) : join(scratch, 'NotoSansTC-VF.ttf')
  if (!values.source) {
    const response = await fetch(sourceUrl)
    if (!response.ok) throw new Error(`Noto Sans TC download failed (HTTP ${response.status})`)
    writeFileSync(source, Buffer.from(await response.arrayBuffer()))
  }

  const chars = values.chars
    ? [...new Set(readFileSync(values.chars, 'utf8').replace(/[\r\n]/g, ''))]
      .sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!).join('')
    : collectTitleCharset().chars
  const candidate = join(scratch, 'charset.txt')
  writeFileSync(candidate, chars + '\n')
  const inspectArgs = ['-I', python, '--source', source, '--chars', candidate, '--inspect']
  const info: { sha256: string, version: string, missing: string } = JSON.parse(
    execFileSync('python3', inspectArgs, { encoding: 'utf8' }),
  )
  console.log(`Source SHA-256 ${info.sha256}\nSource version ${info.version}`)
  const missing = new Set(info.missing)
  writeFileSync(candidate, [...chars].filter((char) => !missing.has(char)).join('') + '\n')

  const weights = [800, 900]
  const currentNames = new Set<string>()
  const existingNames = existsSync(outDir)
    ? readdirSync(outDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && isStaleTitleFontFile(entry.name, currentNames))
      .map((entry) => entry.name)
    : []
  const faces = weights.map((weight) => {
    const stem = `NotoSansTC-${weight}`
    const previous = existingNames.find((name) => name.startsWith(`${stem}.`))
    const before = previous ? statSync(join(outDir, previous)).size : 0
    const out = join(scratch, `${stem}.woff2`)
    const args = ['-I', python, '--source', source, '--weight', String(weight), '--chars', candidate, '--out', out]
    const counts: { glyphs: number, cmap: number } = JSON.parse(execFileSync('python3', args, { encoding: 'utf8' }))
    const font = readFileSync(out)
    const bytes = font.length
    const stats = { weight, glyphs: counts.glyphs, cmap: counts.cmap, bytes, change: `${before} → ${bytes}`, 'absent from source': info.missing || 'none' }
    const name = hashedFileName(stem, 'woff2', font)
    return { weight, name, out, stats }
  })
  const css = Buffer.from(buildTitleFontCss(faces))
  const cssName = hashedFileName('title', 'css', css)
  currentNames.add(cssName)
  for (const { name } of faces) currentNames.add(name)

  // Publish only after both weights have built successfully.
  mkdirSync(outDir, { recursive: true })
  copyFileSync(candidate, join(outDir, 'charset.txt'))
  for (const { name, out } of faces) {
    copyFileSync(out, join(outDir, name))
  }
  writeFileSync(join(outDir, cssName), css)
  if (values['out-dir'] === undefined) {
    const manifest = new URL('../lib/i18n/title-font.json', import.meta.url)
    writeFileSync(manifest, JSON.stringify({ css: cssName }, null, 2) + '\n')
  }
  for (const entry of readdirSync(outDir, { withFileTypes: true })) {
    if (!entry.isDirectory() && isStaleTitleFontFile(entry.name, currentNames)) {
      rmSync(join(outDir, entry.name))
    }
  }
  const stats = faces.map((face) => face.stats)
  console.table(stats)

  if (!values.chars && stats.some(({ bytes }) => bytes > TITLE_FACE_BUDGET_BYTES)) {
    const seen = new Set<string>()
    console.table(Object.entries(collectTitleCharsByRule()).map(([rule, candidates]) => {
      const supported = candidates.filter((char) => !missing.has(char))
      const added = supported.filter((char) => !seen.has(char)).length
      supported.forEach((char) => seen.add(char))
      return { rule, 'supported code points': supported.length, 'first added': added }
    }))
    console.warn('The complete census exceeds the 120 KiB per-face budget.')
  }
} finally {
  rmSync(scratch, { recursive: true })
}
