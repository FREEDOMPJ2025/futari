/**
 * The zh-TW title subset is the union of:
 * a. Text, string literals, template parts and dictionary references inside
 *    h1–h6, .cjk-h, .landing-faq-title and inline --font-title consumers.
 *    Resolve local aliases and iteration bindings where possible. Otherwise
 *    try the property path without its root identifier, then without its
 *    first segment. Sample dictionary functions and expand iterated collections.
 * b. Text and dictionary references in JSX title, heading, headline and question props.
 * c. CJK literals in data properties named title, heading, headline, question or q.
 * d. Dictionary string leaves whose last key is a title-like key or h1–h6.
 * e. Printable ASCII, title punctuation and the original fixed Chinese copy.
 *
 * Scan app/, components/ and lib/, excluding tests, build output and other
 * locale dictionaries. Strip markup, placeholders and control characters.
 * Source-font coverage is checked by the generator.
 */
import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { zhTW } from '../../lib/i18n/locales/zh-TW.ts'

const root = fileURLToPath(new URL('../..', import.meta.url))
const titleProp = /^(title|heading|headline|question)$/
const titleKey = /title|heading|headline|question|taglineHtml|wordmark|^h[1-6]$/i
const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u
const iteration = /^(map|flatMap|forEach|filter|some|every|find|reduce)$/
const extras = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')
  + '、。「」『』，．？！：；（）—–…·“”‘’《》〈〉％＋－／兩個人一本帳常見問題'

function filesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) {
      return /^(node_modules|\.next|__tests__|tests|__mocks__)$/.test(entry.name) ? [] : filesIn(file)
    }
    if (dir === join(root, 'lib/i18n/locales') && entry.name !== 'zh-TW.ts') return []
    return /\.tsx?$/.test(entry.name) && !/\.(test|spec|d)\.tsx?$/.test(entry.name) ? [file] : []
  })
}

function nameOf(node: ts.Node | undefined): string {
  return node && (ts.isIdentifier(node) || ts.isStringLiteral(node) || ts.isNumericLiteral(node))
    ? node.text : ''
}

function normalize(raw: string): string {
  let text = raw.replace(/<[^>]*>/gu, '')
  // Remove inner expressions first so nested template placeholders disappear whole.
  while (/\{[^{}]*\}/u.test(text)) text = text.replace(/\$?\{[^{}]*\}/gu, '')
  return text.replace(/\p{Cc}/gu, '')
}

function literalParts(node: ts.Node): string[] {
  if (ts.isStringLiteralLike(node)) return [node.text]
  if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map(({ literal }) => literal.text)]
  if (ts.isConditionalExpression(node)) return [...literalParts(node.whenTrue), ...literalParts(node.whenFalse)]
  const parts: string[] = []
  ts.forEachChild(node, (child) => { parts.push(...literalParts(child)) })
  return parts
}

function usesTitleStack(opening: ts.JsxOpeningLikeElement): boolean {
  if (/^h[1-6]$/.test(nameOf(opening.tagName))) return true
  return opening.attributes.properties.some((attr) => {
    if (!ts.isJsxAttribute(attr) || !attr.initializer) return false
    if (nameOf(attr.name) === 'className') {
      return literalParts(attr.initializer).some((part) => /(^|\s)(cjk-h|landing-faq-title)(\s|$)/.test(part))
    }
    if (nameOf(attr.name) !== 'style') return false
    function hasTitleFamily(node: ts.Node): boolean {
      if (ts.isPropertyAssignment(node) && nameOf(node.name) === 'fontFamily') {
        return literalParts(node.initializer).some((part) => /var\(\s*--font-title\s*\)/.test(part))
      }
      return ts.forEachChild(node, hasTitleFamily) ?? false
    }
    return hasTitleFamily(attr.initializer)
  })
}

const each = Symbol('collection item')
type Path = (string | typeof each)[]

function lookup(value: unknown, path: Path): unknown[] {
  if (path.length === 0) return value === undefined ? [] : [value]
  if (!value || typeof value !== 'object') return []
  const [key, ...rest] = path
  if (key === each) return Object.values(value).flatMap((item) => lookup(item, rest))
  return Object.hasOwn(value, key) ? lookup((value as Record<string, unknown>)[key], rest) : []
}

function walkDictionary(value: unknown, visit: (value: unknown, path: string[]) => void, path: string[] = []) {
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) walkDictionary(child, visit, [...path, key])
  } else {
    visit(value, path)
  }
}

function scan() {
  const files = ['app', 'components', 'lib'].flatMap((dir) => filesIn(join(root, dir))).sort()
  const program = ts.createProgram(files, { noResolve: true, noLib: true, types: [], jsx: ts.JsxEmit.Preserve })
  const checker = program.getTypeChecker()
  const sources = new Map<string, Set<string>>()
  const strings = new Set<string>()
  const rules = new Map<string, Set<string>>()

  function add(raw: string, rule: string, location: string) {
    const text = normalize(raw)
    const title = text.trim()
    if (rule !== 'e' && title && (cjk.test(title) || /^[\x20-\x7e]+$/.test(title))) strings.add(title)
    const chars = rules.get(rule) ?? new Set<string>()
    for (const char of text) {
      chars.add(char)
      const origins = sources.get(char) ?? new Set<string>()
      origins.add(`${rule} ${location}: ${JSON.stringify(raw)}`)
      sources.set(char, origins)
    }
    rules.set(rule, chars)
  }

  function translationTypePath(type: ts.TypeNode, depth = 0): string[] | undefined {
    if (depth > 12) return
    if (ts.isIndexedAccessTypeNode(type) && ts.isLiteralTypeNode(type.indexType)
      && ts.isStringLiteral(type.indexType.literal)) {
      const base = translationTypePath(type.objectType, depth + 1)
      if (base) return [...base, type.indexType.literal.text]
    }
    if (ts.isTypeReferenceNode(type)) {
      if (nameOf(type.typeName) === 'Translations') return []
      const declarations = checker.getSymbolAtLocation(type.typeName)?.declarations
      const alias = declarations?.find(ts.isTypeAliasDeclaration)
      if (alias) return translationTypePath(alias.type, depth + 1)
    }
  }

  // The checker supplies lexical bindings only. Resolve static values without
  // importing site modules or evaluating application code.
  function project(node: ts.Node, path: Path = [], depth = 0): unknown[] {
    if (depth > 24) return []
    const read = (child: ts.Node, tail = path) => project(child, tail, depth + 1)
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node)
      || ts.isSatisfiesExpression(node) || ts.isAwaitExpression(node)) return read(node.expression)
    if (ts.isConditionalExpression(node)) return [...read(node.whenTrue), ...read(node.whenFalse)]
    if (ts.isStringLiteralLike(node)) return lookup(node.text, path)
    if (ts.isPropertyAccessExpression(node)) return read(node.expression, [node.name.text, ...path])
    if (ts.isElementAccessExpression(node)) {
      if (ts.isIdentifier(node.expression) && node.expression.text === 'dictionaries') return lookup(zhTW, path)
      const arg = node.argumentExpression
      const key = ts.isStringLiteral(arg) || ts.isNumericLiteral(arg) ? arg.text : each
      return read(node.expression, [key, ...path])
    }
    if (ts.isCallExpression(node)) {
      if (/^(useTranslations|getTranslations)$/.test(nameOf(node.expression))) return lookup(zhTW, path)
      if (ts.isPropertyAccessExpression(node.expression) && /^(filter|slice)$/.test(node.expression.name.text)) {
        return read(node.expression.expression)
      }
    }
    if (ts.isArrayLiteralExpression(node) && path.length) {
      const [key, ...rest] = path
      return key === each ? node.elements.flatMap((item) => read(item, rest))
        : node.elements[Number(key)] ? read(node.elements[Number(key)], rest) : []
    }
    if (ts.isObjectLiteralExpression(node) && path.length) {
      const [key, ...rest] = path
      return node.properties.flatMap((prop) => {
        if (nameOf(prop.name) !== key) return []
        if (ts.isPropertyAssignment(prop)) return read(prop.initializer, rest)
        if (ts.isShorthandPropertyAssignment(prop)) {
          const decl = checker.getShorthandAssignmentValueSymbol(prop)?.valueDeclaration
          if (decl) return read(decl, rest)
        }
        return []
      })
    }
    if (ts.isIdentifier(node)) {
      if (node.text === 'zhTW') return lookup(zhTW, path)
      const decl = checker.getSymbolAtLocation(node)?.valueDeclaration
      if (decl) return read(decl)
    }
    if (ts.isVariableDeclaration(node) && node.initializer) return read(node.initializer)
    if (ts.isBindingElement(node)) {
      const key = node.propertyName ?? node.name
      if (ts.isObjectBindingPattern(node.parent)) return read(node.parent.parent, [nameOf(key), ...path])
      return read(node.parent.parent, [String(node.parent.elements.indexOf(node)), ...path])
    }
    if (ts.isParameter(node) && (ts.isArrowFunction(node.parent) || ts.isFunctionExpression(node.parent))) {
      const call = node.parent.parent
      if (ts.isCallExpression(call) && call.arguments[0] === node.parent && node.parent.parameters[0] === node
        && ts.isPropertyAccessExpression(call.expression) && iteration.test(call.expression.name.text)) {
        return read(call.expression.expression, [each, ...path])
      }
    }
    if (ts.isParameter(node) && node.type) {
      let type: ts.TypeNode | undefined = node.type
      let remaining = path
      while (type && ts.isTypeLiteralNode(type) && remaining.length) {
        const [key, ...rest] = remaining
        const member: ts.TypeElement | undefined = type.members.find((member) => nameOf(member.name) === key)
        type = member && ts.isPropertySignature(member) ? member.type : undefined
        remaining = rest
      }
      const prefix = type && translationTypePath(type)
      if (prefix) return lookup(zhTW, [...prefix, ...remaining])
    }
    return []
  }

  function resolveCopy(node: ts.Node, tail: Path = []): unknown[] {
    const resolved = project(node, tail)
    if (resolved.length) return resolved
    const keys = [...tail]
    while (ts.isPropertyAccessExpression(node)) {
      keys.unshift(node.name.text)
      node = node.expression
    }
    if (!ts.isIdentifier(node) || !keys.length) return []
    // A callback such as steps.map(step => <h3>{step.name}</h3>) may use
    // a copy path whose receiver is supplied by the parent component.
    const declaration = checker.getSymbolAtLocation(node)?.valueDeclaration
    if (declaration && ts.isParameter(declaration) && (ts.isArrowFunction(declaration.parent) || ts.isFunctionExpression(declaration.parent))) {
      const call = declaration.parent.parent
      if (ts.isCallExpression(call) && call.arguments[0] === declaration.parent && declaration.parent.parameters[0] === declaration
        && ts.isPropertyAccessExpression(call.expression) && iteration.test(call.expression.name.text)) {
        return resolveCopy(call.expression.expression, [each, ...keys])
      }
    }
    return [...lookup(zhTW, keys), ...(keys.length > 1 ? lookup(zhTW, keys.slice(1)) : [])]
  }

  for (const file of files) {
    const source = program.getSourceFile(file)!
    const path = relative(root, file)
    function collect(node: ts.Node, rule: string) {
      function emit(raw: string, origin: ts.Node) {
        const { line } = source.getLineAndCharacterOfPosition(origin.getStart(source))
        add(raw, rule, `${path}:${line + 1}`)
      }

      function visitValue(value: unknown, origin: ts.Node, expand: boolean) {
        if (typeof value === 'string') emit(value, origin)
        if (typeof value === 'function') {
          for (const args of [[0, 1, 2], [1, 2, 3], [2, 0, 1], ['A', 'B', 'C'], ['Alex', 'Sam'], ['A', 2, 'B'], [2, 'A', 'B']]) {
            let sample: unknown
            try {
              sample = (value as (...args: (string | number)[]) => unknown)(...args)
            } catch {
              continue
            }
            if (typeof sample === 'string') emit(sample, origin)
          }
        }
        if (expand && value && typeof value === 'object') {
          walkDictionary(value, (leaf) => visitValue(leaf, origin, false))
        }
      }

      function visit(node: ts.Node): void {
        if (ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
          emit(ts.isJsxText(node) ? node.text.trim() : node.text, node)
          return
        }
        if (ts.isJsxAttribute(node) && /^(className|style|key|ref)$/.test(nameOf(node.name))) return
        if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
          ts.forEachChild(node.attributes, visit)
          return
        }
        if (ts.isJsxClosingElement(node) || ts.isTypeNode(node)) return
        if (ts.isPropertyAssignment(node)) return visit(node.initializer)
        if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node) || ts.isIdentifier(node)) {
          for (const value of resolveCopy(node)) visitValue(value, node, false)
          return
        }
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
          && iteration.test(node.expression.name.text)) {
          for (const value of resolveCopy(node.expression.expression)) visitValue(value, node, true)
          node.arguments.forEach(visit)
          return
        }
        ts.forEachChild(node, visit)
      }
      visit(node)
    }

    function visit(node: ts.Node) {
      if (ts.isJsxElement(node) && usesTitleStack(node.openingElement)) collect(node, 'a')
      if (ts.isJsxSelfClosingElement(node) && usesTitleStack(node)) collect(node, 'a')
      if (ts.isJsxAttribute(node) && titleProp.test(nameOf(node.name)) && node.initializer) collect(node.initializer, 'b')
      if (ts.isPropertyAssignment(node) && /^(title|heading|headline|question|q)$/.test(nameOf(node.name))
        && ts.isStringLiteralLike(node.initializer) && cjk.test(node.initializer.text)) collect(node.initializer, 'c')
      ts.forEachChild(node, visit)
    }
    visit(source)
  }

  walkDictionary(zhTW, (value, path) => {
    if (typeof value === 'string' && titleKey.test(path[path.length - 1])) add(value, 'd', `zh-TW.${path.join('.')}`)
  })
  add(extras, 'e', 'fixed title characters')
  return { sources, strings, rules }
}

let census: ReturnType<typeof scan> | undefined
const getCensus = () => census ??= scan()

export function collectTitleCharset(): { chars: string, sources: Record<string, string[]> } {
  const sources = getCensus().sources
  const chars = [...sources.keys()].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!)
  return {
    chars: chars.join(''),
    sources: Object.fromEntries(chars.map((char) => [char, [...sources.get(char)!]])),
  }
}

export function collectTitleStrings(): string[] {
  return [...getCensus().strings].sort()
}

export function collectTitleCharsByRule(): Record<string, string[]> {
  return Object.fromEntries([...getCensus().rules].sort().map(([rule, chars]) => [rule, [...chars]]))
}
