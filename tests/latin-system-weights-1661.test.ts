import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('app/globals.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/gi)].map(([rule, block]) => ({ rule, block }))
const local = /\blocal\s*\(/i
const latinFamilies = ['"SF Pro Text"', '"SF Pro Display"', '"Segoe UI"']

describe('system Latin weights (#1661)', () => {
  it('uses system families directly instead of local font-face sources', () => {
    const offenders = faces.filter(({ block }) =>
      [...block.matchAll(/(?:^|;)\s*src\s*:\s*((?:[^;()]|\([^)]*\))*)/gi)]
        .some(([, sources]) => local.test(sources)),
    ).map(({ rule }) => rule)

    expect(offenders, 'Remove local() from @font-face src in app/globals.css and name the system family directly in --font-locale.').toEqual([])
  })

  it('keeps local faces from claiming a weight range', () => {
    const weightRange = /(?:^|;)\s*font-weight\s*:\s*\d*\.?\d+\s+\d*\.?\d+\s*(?:;|$)/i
    const offenders = faces.filter(({ block }) => weightRange.test(block) && local.test(block))
      .map(({ rule }) => rule)

    expect(offenders, 'Remove the local() @font-face weight range in app/globals.css so the system family can select a different face for each weight.').toEqual([])
  })

  it.each(['en', 'zh-TW', 'zh-CN', 'ja'])('starts the %s locale stack with the Latin families', (locale) => {
    const selector = locale === 'en' ? ':root,html:lang(en)' : 'html:lang(' + locale + ')'
    const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .find(([, selectors]) => selectors.replace(/\s+/g, '') === selector)
    const stack = rule?.[2].match(/(?:^|;)\s*--font-locale\s*:\s*([^;]+)/)?.[1]
    const prefix = stack?.split(',').slice(0, latinFamilies.length).map((family) => family.trim())

    expect(prefix, 'Start the ' + locale + ' --font-locale stack with "SF Pro Text", "SF Pro Display", and "Segoe UI", before CJK or system-ui fallbacks.').toEqual(latinFamilies)
  })
})
