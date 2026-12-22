// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { brotliDecompressSync } from 'node:zlib'
import { beforeAll, describe, expect, it } from 'vitest'
import { collectTitleCharset, collectTitleStrings } from '../scripts/lib/zh-tw-title-census'

const fontDir = new URL('../public/fonts/noto-sans-tc-title/', import.meta.url)
const regenerate = 'run npm run fonts:title-subset'
// Absent from the Noto Sans TC source cmap: two symbols from zh-TW copy
// and two simplified characters in the localized global error data.
const absentFromSource = new Set('˅✦刚状')

function readCmap(font: Buffer): Set<number> {
  expect(font.toString('ascii', 0, 4)).toBe('wOF2')
  const tables = font.readUInt16BE(12)
  const compressedLength = font.readUInt32BE(20)
  let cursor = 48
  function readBase128(): number {
    let value = 0
    for (let i = 0; i < 5; i++) {
      const byte = font.readUInt8(cursor++)
      value = value * 128 + (byte & 0x7f)
      if ((byte & 0x80) === 0) return value
    }
    throw new Error('Invalid WOFF2 UIntBase128')
  }

  let offset = 0
  let cmapOffset = -1
  let cmapLength = 0
  for (let i = 0; i < tables; i++) {
    const flags = font.readUInt8(cursor++)
    const index = flags & 0x3f
    const version = flags >> 6
    const tag = index === 63 ? font.toString('ascii', cursor, cursor + 4) : undefined
    if (tag !== undefined) cursor += 4
    const length = readBase128()
    const glyfOrLoca = index === 10 || index === 11 || tag === 'glyf' || tag === 'loca'
    const transformed = glyfOrLoca ? version !== 3 : version !== 0
    if (index === 0 || tag === 'cmap') {
      expect(transformed, 'The cmap table must be untransformed').toBe(false)
      cmapOffset = offset
      cmapLength = length
    }
    offset += transformed ? readBase128() : length
  }
  expect(cmapOffset, 'WOFF2 cmap table offset').toBeGreaterThanOrEqual(0)
  const stream = brotliDecompressSync(font.subarray(cursor, cursor + compressedLength))
  const cmap = stream.subarray(cmapOffset, cmapOffset + cmapLength)
  const covered = new Set<number>()
  const subtables = new Set<number>()
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const record = 4 + i * 8
    const platform = cmap.readUInt16BE(record)
    const encoding = cmap.readUInt16BE(record + 2)
    if (platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10))) {
      subtables.add(cmap.readUInt32BE(record + 4))
    }
  }
  for (const start of subtables) {
    const format = cmap.readUInt16BE(start)
    if (format === 4) {
      const count = cmap.readUInt16BE(start + 6) / 2
      const ends = start + 14
      const starts = ends + 2 * count + 2
      const deltas = starts + 2 * count
      const ranges = deltas + 2 * count
      for (let i = 0; i < count; i++) {
        const first = cmap.readUInt16BE(starts + i * 2)
        const last = cmap.readUInt16BE(ends + i * 2)
        const delta = cmap.readInt16BE(deltas + i * 2)
        const range = ranges + i * 2
        const relative = cmap.readUInt16BE(range)
        for (let cp = first; cp <= last && cp < 0xffff; cp++) {
          const glyph = relative ? cmap.readUInt16BE(range + relative + (cp - first) * 2) : cp
          if ((!relative || glyph !== 0) && ((glyph + delta) & 0xffff) !== 0) covered.add(cp)
        }
      }
    }
    if (format === 12) {
      const groups = cmap.readUInt32BE(start + 12)
      for (let i = 0; i < groups; i++) {
        const group = start + 16 + i * 12
        const first = cmap.readUInt32BE(group)
        const last = cmap.readUInt32BE(group + 4)
        const firstGlyph = cmap.readUInt32BE(group + 8)
        for (let cp = first + Number(firstGlyph === 0); cp <= last; cp++) covered.add(cp)
      }
    }
  }
  expect(covered.size, 'Unicode coverage in cmap format 4 or 12').toBeGreaterThan(0)
  return covered
}

const reviewed = {
  'settings after sign-in': [
    '匯入歷史',
    '我在已離開帳本裡的名字',
  ],
  '/zh-TW/features/shortcuts': [
    '付完款，讓 iPhone 把「新增紀錄」打開',
    'Apple Pay 或 LINE Pay 付款後，怎麼快速記到 Futari？',
    'Apple Pay：刷完卡就跳出「新增紀錄」',
    '新增「錢包」自動化',
    '加入「Futari 記一筆」動作',
    '設定金額與備註，分類留空',
    '其他做法與參考',
    '常見狀況',
    '什麼時候不會跳出來',
    'LINE Pay：用「付款完成」的通知觸發',
    '新增通知自動化',
    '只取出數字金額',
    '準備描述（可選）',
    '組出網址並打開',
    '備用：還不能使用動作時，用網址打開',
    '把金額取整數（建議）',
    '把商家名稱做 URL 編碼',
    '用「文字」組出網址',
    '打開 URL',
    '沒有裝 App：用網頁網址',
    '網址可以帶哪些值',
    '分類 id',
  ],
  '/zh-TW/features/outing': [
    '這次出去玩的帳，大家一起記',
    '出遊分帳，怎麼做才不用每個人都裝 App？',
    '從一個連結開始',
    '一次出遊分帳的例子',
    '這些時候用得上',
    '週末露營，大家輪流付',
    '慶生聚餐，壽星不用出',
    '兩對情侶一起出去',
    '半路才加入的朋友',
    '出遊結束之後',
    '如果你是被邀請的朋友',
    '常見問題',
    '下次出去玩，先開一個出遊',
  ],
  '/zh-TW/use-case': [
    '你們現在，是哪一種一起生活？',
    '挑一個最接近你們的',
  ],
  '/zh-TW/sign-in': [
    'Futari',
    '· 兩個人的家計簿｜伴侶／夫妻共享記帳 App',
    '開發日誌',
    '情侶 AA 制記帳，到底有沒有更好的辦法？',
    '新婚夫妻的生活費怎麼分攤才不傷感情？',
    '我們以前用 Excel 記旅行帳，直到有了旅行子帳本',
    '車輛費用怎麼跟日常帳分開又不失聯？',
    '每一筆支出背後，都是一個「我記得」',
    '記帳 app 會不會突然消失？我們的資料怎麼辦？',
    'Futari 是什麼，也是什麼不是',
  ],
}

let charset: string
let sources: Record<string, string[]>
beforeAll(() => {
  const census = collectTitleCharset()
  charset = [...census.chars].filter((char) => !absentFromSource.has(char)).join('')
  sources = census.sources
})

function describeMissing(chars: string[]): string {
  return chars.map((char) => `${char} (U+${char.codePointAt(0)!.toString(16).toUpperCase()}): ${sources[char]?.[0] ?? ''}`).join('\n')
}

it('keeps charset.txt in sync with the zh-TW title census', () => {
  const onDisk = readFileSync(new URL('charset.txt', fontDir), 'utf8')
  const saved = new Set(onDisk.trimEnd())
  const missing = [...charset].filter((char) => !saved.has(char))
  expect(onDisk, `Stale charset.txt, ${regenerate}\n${describeMissing(missing)}`).toBe(charset + '\n')
})

it.each(Object.entries(reviewed))('censuses the reviewed headings for %s', (_page, headings) => {
  expect(collectTitleStrings()).toEqual(expect.arrayContaining(headings))
})

describe.each([800, 900])('Noto Sans TC Title %i', (weight) => {
  let font: Buffer
  let covered: Set<number>
  beforeAll(() => {
    const pattern = new RegExp(`^NotoSansTC-${weight}\\.[0-9a-f]{8}\\.woff2$`)
    const name = readdirSync(fontDir).find((file) => pattern.test(file))
    if (!name) throw new Error(`Missing hashed title font for weight ${weight}, ${regenerate}`)
    font = readFileSync(new URL(name, fontDir))
    covered = readCmap(font)
  })

  it('covers every supported character in the census', () => {
    const missing = [...charset].filter((char) => !covered.has(char.codePointAt(0)!))
    expect(missing, `Missing title glyphs, ${regenerate}\n${describeMissing(missing)}`).toEqual([])
  })

  it.each(Object.entries(reviewed))('covers the reviewed headings for %s', (_page, headings) => {
    const missing = headings.flatMap((title) => {
      const chars = [...new Set(title)].filter((char) => !covered.has(char.codePointAt(0)!))
      return chars.length ? [`${title}: ${chars.join('')}`] : []
    })
    expect(missing, `Incomplete reviewed headings, ${regenerate}`).toEqual([])
  })

  it('fits in 120 KiB', () => {
    expect(font.length).toBeLessThanOrEqual(120 * 1024)
  })
})
