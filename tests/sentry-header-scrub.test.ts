// @vitest-environment node
/**
 * #1982 — header-style values in free text (`cookie`, `authorization`,
 * `x-forwarded-for`): the whole value is masked, JSON neighbours stay, a
 * second pass changes nothing and the work stays linear. Every value is a
 * placeholder.
 */
import { describe, expect, it } from 'vitest'
import type { Log } from '@sentry/nextjs'
import { scrubSentryLog } from '@/lib/observability/sentryScrub'
import { scrubSensitiveText } from '@/lib/observability/sentrySensitive'

const A = 'FakeFirst0001'
const B = 'FakeSecond0002'
const F = '[Filtered]'

function scrub(text: string): string {
  const once = scrubSensitiveText(text)
  expect(scrubSensitiveText(once)).toBe(once)
  const log = scrubSentryLog({ level: 'error', message: text } as Log).message as string
  expect(log).not.toMatch(/fake/i)
  expect(scrubSentryLog({ level: 'error', message: log } as Log).message).toBe(log)
  return once
}

describe('header value without an enclosing quote', () => {
  it.each([
    ['cookie', `cookie: a=${A}; b=${B}`, `cookie: ${F}`],
    ['mixed case', `sent CoOkIe: a=${A}; b=${B}`, `sent CoOkIe: ${F}`],
    ['equals sign', `cookie=a=${A}; b=${B}`, `cookie=${F}`],
    ['set-cookie', `set-cookie: a=${A}; Path=/, b=${B}`, `set-cookie: ${F}`],
    ['set_cookie', `set_cookie = a=${A}; b=${B}`, `set_cookie = ${F}`],
    ['dotted path', `req.headers.cookie: a=${A}, b=${B}`, `req.headers.cookie: ${F}`],
    ['bracketed name', `headers['cookie']: a=${A}, b=${B}`, `headers['cookie']: ${F}`],
    ['leading dash', `--cookie=a=${A}; b=${B}`, `--cookie=${F}`],
    ['two-part scheme', `authorization: Token ${A}`, `authorization: ${F}`],
    ['scheme with parameters', `Proxy-Authorization: Digest username="${A}", response="${B}"`, `Proxy-Authorization: ${F}`],
    ['bearer', `authorization: Bearer ${A} ${B}`, `authorization: ${F}`],
    ['client address list', `x-forwarded-for: ${A}, ${B}`, `x-forwarded-for: ${F}`],
    ['quotes and apostrophes inside', `cookie: a="${A}", b='x', c=it's ${B}`, `cookie: ${F}`],
    ['fully quoted value, more after it', `cookie: "a=${A}"; b=${B}`, `cookie: ${F}`],
    ['existing marker inside', `cookie: a=${F}; b=${B}`, `cookie: ${F}`],
    ['length marker inside', `cookie: a=[Filtered: too long] b=${B}`, `cookie: ${F}`],
    ['escaped line break before the name', `x\\ncookie: a=${A}; b=${B}`, `x\\ncookie: ${F}`],
    ['stray quote before the name', `5" wide, cookie: a="${A}", b=${B}`, `5" wide, cookie: ${F}`],
    ['apostrophe before the name', `it's cookie: a='${A}', b=${B}`, `it's cookie: ${F}`],
    ['quoted word before the name', `got "x" cookie: a="${A}", b=${B}`, `got "x" cookie: ${F}`],
  ])('masks to the end of the line: %s', (_name, text, expected) => {
    expect(scrub(text)).toBe(expected)
    expect(scrub(`${text}\r\nstatus: 500`)).toBe(`${expected}\r\nstatus: 500`)
    expect(scrub(`${text}\nstatus: 500`)).toBe(`${expected}\nstatus: 500`)
  })

  it('masks each of several header lines', () => {
    expect(scrub(`Cookie: a=${A}\r\nAuthorization: Custom ${B}\r\nHost: futari.example`))
      .toBe(`Cookie: ${F}\r\nAuthorization: ${F}\r\nHost: futari.example`)
  })

  it('leaves an empty value alone', () => {
    expect(scrub('cookie:')).toBe('cookie:')
    expect(scrub('cookie:  \r\n')).toBe('cookie:  \r\n')
  })

  it('masks the next non-empty line when the rest of the line is blank', () => {
    expect(scrub(`cookie: \r\n\r\n a=${A}; b=${B}\r\nstatus: 500`)).toBe(`cookie: \r\n\r\n ${F}\r\nstatus: 500`)
  })

  it('masks a bracketed value to its end or the end of the line, whichever is later', () => {
    expect(scrub(`cookies: {\n a: '${A}',\n b: '${B}'\n}\nstatus: 500`)).toBe(`cookies: ${F}\nstatus: 500`)
    expect(scrub(`cookie: [x] a=${A}; b=${B}\nstatus: 500`)).toBe(`cookie: ${F}\nstatus: 500`)
    expect(scrub(`cookie: {a=${A}\n b=${B}`)).toBe(`cookie: ${F}`)
  })

  it('masks a quoted value that spans lines', () => {
    expect(scrub(`cookie: "a=${A}\n b=${B}"; c=1\nstatus: 500`)).toBe(`cookie: ${F}\nstatus: 500`)
    expect(scrub(`{"note":"cookie: \\"a=${A}\\n b=${B}\\"; c=1\\nHost: x","status":500}`)).toBe(`{"note":"cookie: ${F}\\nHost: x","status":500}`)
  })

  it('masks the value of the last name or scheme on the line when it is on the next line', () => {
    expect(scrub(`authorization: Bearer \r\n ${A}\r\nstatus: 500`)).toBe(`authorization: ${F}\r\nstatus: 500`)
    expect(scrub(`cookie: a=1; token=\n${A}\nstatus: 500`)).toBe(`cookie: ${F}\nstatus: 500`)
    expect(scrub(`set-cookie: a=1; token\n= ${A}\nstatus: 500`)).toBe(`set-cookie: ${F}\nstatus: 500`)
    expect(scrub(`cookie: a=${A}=\nstatus: 500`)).toBe(`cookie: ${F}\nstatus: 500`)
  })

  it.each([
    ['double quotes', `token="1\n${A}"`],
    ['single quotes', `token='1\r\n${A}'`],
    ['escaped quotes', `token=\\"1\n${A}\\"`],
    ['a list', `password: [1,\n${A}]`],
    ['an object', `Cookie:{x:1\n${A}}`],
    ['a quote that never closes', `token="1\n${A}`],
  ])('masks a named part of the value that spans lines: %s', (_name, part) => {
    expect(scrub(`cookie: a=1; ${part}`)).toBe(`cookie: ${F}`)
    if (!part.endsWith(A)) expect(scrub(`cookie: a=1; ${part}; b=${B}\nstatus: 500`)).toBe(`cookie: ${F}\nstatus: 500`)
  })

  it('masks the whole value when another rule matches right in front of the name', () => {
    for (const before of ['https://a.example/cb?x=1,', '/invite/x,', '%2Fcb%3Fcode%3Dx,', 'token=', 'code: ', 'a@b.example,']) {
      expect(scrub(`${before}cookie: a=${A}; b=${B}\nstatus: 500`)).toMatch(/\nstatus: 500$/)
    }
  })

  it('keeps the query-string rule for a name that is a query parameter', () => {
    expect(scrub(`path?cookie=${A}&status=500 done`)).toBe(`path?cookie=${F}&status=500 done`)
    expect(scrub(`path?x=1&authorization=${A}&status=500`)).toBe(`path?x=1&authorization=${F}&status=500`)
  })
})

it('masks a value whose own text is the name of the next one', () => {
  expect(scrubSensitiveText(`token=password: ${A} status=500`)).toBe(`token=${F} status=500`)
  expect(scrubSensitiveText(`1token=xtoken=['${A}', '${B}'] status=500`)).toBe(`1token=${F} status=500`)
  expect(scrubSensitiveText(`token: `.repeat(20_000) + A)).not.toContain(A)
})

it('masks what a chain of names and schemes leads to', () => {
  for (const chain of ['token=password: code: ', 'password: password: password: "', 'token=xBearer password: ', 'token=Bearer Bearer ', 'password: code:\\npassword: ', 'code:(password: password: [1\n']) {
    expect(scrubSensitiveText(chain + A)).not.toContain(A)
    expect(scrubSensitiveText(`cookie: a=1; ${chain}${A}`)).toBe(`cookie: ${F}`)
    expect(scrubSensitiveText(`cookie: a=1; ${chain.replace(/ $/, '\n')}${A}`)).toBe(`cookie: ${F}`)
  }
})

it('masks a value whose name directly follows a masked one', () => {
  for (const text of [`token=[x]code:${A}`, `password: ${F}code:${A}`, `token=x""password: ${A}`]) {
    expect(scrubSensitiveText(text)).not.toContain(A)
  }
})

describe('header value inside a quoted string', () => {
  const nest = (value: unknown, levels: number): string => {
    let out = JSON.stringify(value)
    for (let i = 0; i < levels; i++) out = JSON.stringify({ body: out, ok: true })
    return out
  }

  it('masks the value and keeps the JSON neighbours', () => {
    expect(scrub(`{"note":"sent cookie: a=${A}; SID=${B}","status":500}`))
      .toBe(`{"note":"sent cookie: ${F}","status":500}`)
  })

  it.each([0, 1, 2, 3])('stops at the closing quote of the same escape level (%i levels up)', levels => {
    const out = scrub(nest({ note: `sent cookie: a=${A}; c="it's"; b=${B}`, status: 500 }, levels))
    expect(out).toBe(nest({ note: `sent cookie: ${F}`, status: 500 }, levels))
  })

  it.each([0, 1, 2, 3])('stops at an escaped line break of the same level (%i levels up)', levels => {
    const out = scrub(nest({ note: `Cookie: a=${A}, b=${B}\r\nHost: futari.example`, status: 500 }, levels))
    expect(out).toBe(nest({ note: `Cookie: ${F}\r\nHost: futari.example`, status: 500 }, levels))
  })

  it('keeps an empty value and its neighbours', () => {
    expect(scrub('{"note":"sent cookie:","status":500}')).toBe('{"note":"sent cookie:","status":500}')
    expect(scrub('{"note":"sent cookie: ","status":500}')).toBe('{"note":"sent cookie: ","status":500}')
  })

  it('does not end at an unescaped quote or an apostrophe inside the value', () => {
    expect(scrub(`{"note":"cookie: a="${A}"; b=${B}","status":500}`)).toBe(`{"note":"cookie: ${F}","status":500}`)
    expect(scrub(`{"note":"cookie: a="${A}", b=${B}","status":500}`)).toBe(`{"note":"cookie: ${F}","status":500}`)
    expect(scrub(`{"note":"cookie: a='${A}', b=${B}","status":500}`)).toBe(`{"note":"cookie: ${F}","status":500}`)
  })

  it('masks to the end when the closing quote is missing', () => {
    expect(scrub(`{"note":"cookie: a=${A}, b=${B}`)).toBe(`{"note":"cookie: ${F}`)
    expect(scrub(`{"note":"cookie: a=${A}"; b=${B}`)).toBe(`{"note":"cookie: ${F}`)
  })

  it('masks a bracketed value up to the closing quote', () => {
    expect(scrub(`{"note":"cookies: {a: ${A}\\n b: ${B}} x","status":500}`)).toBe(`{"note":"cookies: ${F}","status":500}`)
    expect(scrub(`{"note":"cookies: [${A}, \\n ${B}","status":500}`)).toBe(`{"note":"cookies: ${F}","status":500}`)
  })

  it('masks the text after a quoted label', () => {
    expect(scrub(`got "cookie:" a=${A}; b=${B}`)).toBe(`got "cookie:" ${F}`)
    expect(scrub(`log("cookie:", a="${A}"; b=${B})`)).toBe(`log("cookie:", ${F}`)
    expect(scrub(`log("cookie:") a=${A}`)).toBe(`log("cookie:") ${F}`)
    expect(scrub(`"cookie="\na=${A}`)).toBe(`"cookie="\n${F}`)
    expect(scrub(`["cookie:",\\"${A}\\"`)).toBe(`["cookie:",${F}`)
    expect(scrub(`["cookie:",12345,${A}]`)).toBe(`["cookie:",${F},${F}`)
  })

  it('masks the text after a string whose last word is a sensitive name', () => {
    expect(scrub(`log("cookie: a=1; token=", ${A})`)).toBe(`log("cookie: ${F}", ${F}`)
    expect(scrub(`log("authorization: ") ${A}`)).toBe(`log("authorization: ") ${F}`)
    expect(scrubSensitiveText(`log(token='x password: ', ${A})`)).not.toContain(A)
    expect(scrubSensitiveText(`password="code=" ${A}`)).not.toContain(A)
    for (const text of [`{"note":"cookie: a=${A}; token=","status":500}`, `{"token":"${A} code=","status":500}`]) {
      expect(scrub(text)).toMatch(/\[Filtered\]","status":500\}$/)
    }
  })

  it('masks what follows a string that leaves the value open', () => {
    for (const text of [`log("cookies: [", ${A})`, `log("cookie: {a", ${A})`, `log("cookie: a=1; token='x"\n${A})`, `"authorization: \\"x" ${A}`]) {
      expect(scrub(text)).toMatch(/^(log\()?"(cookies?|authorization): \[Filtered\]"[\s,]+\[Filtered\]$/)
    }
    expect(scrub(`["cookies: [", "${A}", 5, "${B}"`)).toBe(`["cookies: ${F}", "${F}", ${F}, "${F}"`)
    expect(scrub(`["cookie:","${A}","x"`)).toBe(`["cookie:","${F}","x"`)
    expect(scrub(`{"note":"cookies: [${A}","status":500,"x":["y"]`)).toBe(`{"note":"cookies: ${F}","status":500,"x":["y"]`)
  })

  it('stops at the end of a string that ends right after a label', () => {
    for (const text of ['"cookie:', '"cookie:"', '"x cookie: ', '"cookie:\\', '"cookie:\\n', '"cookie:",123', '"cookie:",']) {
      expect(typeof scrubSensitiveText(text)).toBe('string')
    }
  })

  it('keeps the JSON after a quoted label without a value', () => {
    for (const text of [
      '{"note":"cookie:"}', '[{"note":"cookie:"},{"note":"x"}]', '{"a":{"note":"cookie:"},"status":500}',
      '{"body":"say \\"cookie:\\"","status":500}', '{\n "note": "cookie:"\n}',
    ]) expect(scrub(text)).toBe(text)
    expect(scrub('["cookie:",123,"x"]')).toBe(`["cookie:",${F},"x"]`)
  })

  it('masks the value of a name that ends an escaped line, on the next one', () => {
    for (const before of ['', 'a=1 ', 'https://a.example/']) {
      expect(scrub(`{"note":"set-cookie: ${before}token=\\n${A}\\nHost: x","status":500}`))
        .toBe(`{"note":"set-cookie: ${F}\\nHost: x","status":500}`)
    }
  })

  it('masks a bracketed value over escaped lines when its name starts the next line', () => {
    expect(scrub(`{"note":"authorization: \\ncookies=[1,\\n${A}]\\nHost: x","status":500}`))
      .toBe(`{"note":"authorization: \\n${F}\\nHost: x","status":500}`)
    expect(scrub(`{"note":"authorization: \\ncookies: {a:\\n${A}","status":500}`))
      .toBe(`{"note":"authorization: \\n${F}","status":500}`)
  })

  it('masks a named part that spans escaped line breaks, up to the closing quote', () => {
    expect(scrub(`{"note":"cookie: a=1; token='1\\n${A}'; b=${B}\\nHost: x","status":500}`))
      .toBe(`{"note":"cookie: ${F}\\nHost: x","status":500}`)
    expect(scrub(`{"note":"cookie: a=1; token={1\\n${A}","status":500}`)).toBe(`{"note":"cookie: ${F}","status":500}`)
    expect(scrub(`{"note":"cookie: a=${A}; token=","status":500}`)).toBe(`{"note":"cookie: ${F}","status":500}`)
  })
})

describe('header name with its own quotes', () => {
  it('masks only the value and keeps the neighbouring fields', () => {
    expect(scrub(`{"cookie":"a=${A}; b=${B}","status":500,`)).toBe(`{"cookie":"${F}","status":500,`)
    expect(scrub(`{"Set-Cookie": "a=\\"${A}\\", b=${B}", "status": 500,`)).toBe(`{"Set-Cookie": "${F}", "status": 500,`)
    expect(scrub(`{ 'authorization': 'Token ${A}', 'status': 500 }`)).toBe(`{ 'authorization': '${F}', 'status': 500 }`)
    expect(scrub(`{\\"x-forwarded-for\\":\\"${A}, ${B}\\",\\"status\\":500,`)).toBe(`{\\"x-forwarded-for\\":\\"${F}\\",\\"status\\":500,`)
  })

  it('does not end at an unescaped quote inside the value', () => {
    expect(scrub(`{"cookie":"a="${A}", b=${B}","status":500,`)).toBe(`{"cookie":"${F}","status":500,`)
    expect(scrub(`{ 'cookie': 'a=it's ${A}', 'status': 500,`)).not.toMatch(/fake/i)
  })

  it('keeps the fields after a JSON literal', () => {
    expect(scrub('{"cookie":null,"status":500,')).toBe(`{"cookie":"${F}","status":500,`)
  })

  it('masks an unquoted value to the end of the line', () => {
    expect(scrub(`"cookie": a=${A}, b=${B}\nstatus: 500`)).toBe(`"cookie": ${F}\nstatus: 500`)
  })
})

describe('header scrubbing is linear', () => {
  const SIZE = 262_144
  const fill = (unit: string) => unit.repeat(Math.ceil(SIZE / unit.length)).slice(0, SIZE)

  it.each([
    ['repeated quoted headers', fill('"cookie:a",')],
    ['repeated unclosed quotes', fill('"cookie:a"b')],
    ['repeated escaped line breaks', `"${fill('cookie:a\\n')}`],
    ['repeated open brackets', `"${fill('cookie:[\\n')}`],
    ['repeated open brackets, unquoted', fill('cookie:[\n')],
    ['repeated blank values', fill('cookie:\n')],
    ['quotes only', `"cookie:${fill('"')}`],
    ['quotes before a header', `${fill('"')}cookie:a`],
    ['backslashes only', `"cookie:${fill('\\')}`],
    ['backslashes between headers', fill(`"cookie:${'\\'.repeat(200)}",`)],
    ['growing backslash runs', Array.from({ length: 700 }, (_, i) => `${'\\'.repeat(i)}"cookie:a`).join('')],
    ['repeated named parts', `"${fill('cookie:token={\\n')}`],
    ['repeated named parts that close', `"${fill("cookie:token='\\n'\\n")}`],
    ['repeated named parts in short strings', fill('"cookie:token={",')],
    ['repeated named parts over lines', fill('cookie:token=\n')],
    ['repeated named parts over escaped lines', `"${fill('cookie:token=\\n')}`],
    ['named parts before backslashes', `"cookie:${fill(`token=${'\\'.repeat(200)}`)}`],
    ['repeated named parts at two levels', `"${fill('cookie:token=x\\n \\"cookie:token={\\" ')}`],
    ['repeated labels without a value', fill('"cookie:",')],
    ['names without a gap', `cookie:${fill('token=')}`],
    ['names in brackets', `cookie:${'token=['.repeat(16_000)}${']'.repeat(16_000)}`],
    ['names in quotes', `cookie:${fill(`token="token='`)}`],
    ['schemes', `cookie:${fill('Bearer ')}`],
    ['repeated names as values', fill('token=password: ')],
    ['labels in a list', `[${fill('"cookies: [",')}`],
    ['open values before a long name', `[${fill('"cookies: [","aaaaaaaaaaaaaaaaaaaaaaaa":1,')}`],
    ['spaces', `cookie${fill(' ')}`],
    ['escaped breaks before names', fill('\\ncookie')],
  ])('%s', (_name, text) => {
    const start = performance.now()
    scrubSensitiveText(text)
    expect(performance.now() - start).toBeLessThan(500)
  })
})
