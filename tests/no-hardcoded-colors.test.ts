import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

/**
 * #1660 — a hardcoded light colour (inline style, Tailwind arbitrary value,
 * `#fff`, `rgb(...)`) renders as a white block in dark mode with no error from
 * any other tool. This scans app/, components/ and lib/ for colour literals
 * outside CSS, and every file allowed to keep one must say why.
 *
 * Not flagged: comments, `var(--x, #hex)` fallbacks (the token wins when it
 * is defined), shadow values (a dark shadow is harmless on dark), the i18n
 * dictionaries.
 */
const ROOT = process.cwd()
const DIRS = ['app', 'components', 'lib']

const ALLOW: Record<string, string> = {
  'lib/appearance.ts': 'theme-color meta values and the pre-paint script: the browser chrome colour must be a literal',
  'app/(dashboard)/assets/_components/carColor.tsx': 'user-chosen car paint swatches are data, not theme',
  'app/(dashboard)/assets/_components/AssetSheet/CarSheetBody.tsx': 'icon colour drawn on a car paint swatch, not on the theme ground',
  'app/(dashboard)/assets/_components/CarHeroCard.tsx': 'car paint swatch and its dark shadows',
  'components/InAppBrowserGuard.tsx': 'renders before CSS loads; every colour is a var() with a literal fallback',
  'app/[locale]/_landing/PhonePreview.tsx': 'phone bezel is a physical object; same colour in both themes',
  'app/[locale]/_landing/DesktopDownloadBlock.tsx': 'QR code must stay black on white to scan',
  'app/[locale]/sign-in/SignInButton.tsx': 'Apple/Google sign-in buttons follow the vendors brand rules',
  'components/KofiWidget.tsx': 'third-party widget takes colours as config, picked from data-theme at draw time',
  'app/(dashboard)/dashboard/_components/ModeTogglePlaceholder.tsx': 'dark-colour shadow only',
}

const SKIP_DIR = new Set(['i18n', 'node_modules', 'fonts', '.next'])
function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const full = join(dir, e)
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIR.has(e)) walk(full, out)
    } else if (/\.(tsx?|jsx?)$/.test(e) && !/\.test\./.test(e)) out.push(full)
  }
  return out
}

const LITERAL = /#(?![0-9a-fA-F]+=)(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|#(?=[0-9]*[a-fA-F])[0-9a-fA-F]{4}\b|\brgba?\(|\bhsla?\(|(?<![\w-])(?:white|black)(?![\w-])\s*[,)]|\b(?:bg|text|border|ring|fill|stroke)-(?:white|black)\b/

function offenders(file: string): string[] {
  const out: string[] = []
  let inBlock = false
  readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    let line = raw
    // Strip comments, tracking /* ... */ blocks that span lines.
    let cleaned = ''
    while (line.length) {
      if (inBlock) {
        const end = line.indexOf('*/')
        if (end < 0) { line = ''; break }
        line = line.slice(end + 2)
        inBlock = false
      } else {
        const start = line.indexOf('/*')
        const slash = line.indexOf('//')
        if (slash >= 0 && (start < 0 || slash < start) && line[slash - 1] !== ':') { cleaned += line.slice(0, slash); line = ''; break }
        if (start < 0) { cleaned += line; line = ''; break }
        cleaned += line.slice(0, start)
        line = line.slice(start + 2)
        inBlock = true
      }
    }
    cleaned = cleaned.replace(/var\(\s*--[\w-]+\s*,\s*[^)]*\)/g, '')
    if (/shadow/i.test(cleaned)) return
    if (LITERAL.test(cleaned)) out.push(`${relative(ROOT, file)}:${i + 1} ${raw.trim().slice(0, 100)}`)
  })
  return out
}

describe('no hardcoded colours outside the allowlist (#1660)', () => {
  const files = DIRS.flatMap((d) => walk(join(ROOT, d)))

  it('no file outside the allowlist holds a colour literal', () => {
    const bad = files.filter((f) => !(relative(ROOT, f) in ALLOW)).flatMap(offenders)
    expect(bad).toEqual([])
  })

  it('every allowlisted file still exists and still has a literal (no stale entries)', () => {
    const stale = Object.keys(ALLOW).filter((rel) => {
      try {
        return offenders(join(ROOT, rel)).length === 0 && !/shadow|#|rgb/.test(readFileSync(join(ROOT, rel), 'utf8'))
      } catch {
        return true
      }
    })
    expect(stale).toEqual([])
  })

  it('every allowlist entry gives a reason', () => {
    for (const [file, why] of Object.entries(ALLOW)) expect(why.length, file).toBeGreaterThan(10)
  })
})
