import { categoryHue } from './colors'

export type CategoryId =
  | 'dining' | 'clothing' | 'housing' | 'transit'
  | 'education' | 'entertainment' | 'health' | 'financial'
  | 'other' | 'settle'

export interface Category {
  id: CategoryId
  label: string
  mono: string  // single-char monogram
  /** Primary identity color — used directly for donut slices and detail-bar
   *  fills. The lighter `tint` (chip bg) is mathematically derived from this
   *  so feed icons and the donut slice always read as the same hue. */
  color: string
  /** Chip background — `color` mixed with the surface (see `categoryHue`). */
  tint: string
  /** Chip text — `--cat-N-ink`, checked for AA on `tint` in tests/design-contrast.test.ts. */
  ink: string
  /** Alias of `color`. Retained so existing chart / bar-fill callsites keep
   *  reading `.chart` without churn. */
  chart: string
}

/**
 * Single source of truth for category colors. Each entry declares one
 * primary `color` (= donut slice / chart accent) and a dark `ink` for chip
 * text; `tint` is derived so the chip in any feed always shares the donut
 * slice's hue family — that's the contract issue #149 enforces.
 */
// `hue` is the 1..10 slot in the Shunxintang category palette (--cat-N in
// app/globals.css, provisional until Daphne confirms, #1658).
const PALETTE: Array<Pick<Category, 'id' | 'label' | 'mono'> & { hue: number }> = [
  { id: 'dining',        label: '飲食', mono: '食', hue: 1 },
  { id: 'clothing',      label: '服飾', mono: '衣', hue: 5 },
  { id: 'housing',       label: '居住', mono: '住', hue: 8 },
  { id: 'transit',       label: '交通', mono: '行', hue: 4 },
  { id: 'education',     label: '教育', mono: '育', hue: 3 },
  { id: 'entertainment', label: '娛樂', mono: '樂', hue: 6 },
  { id: 'health',        label: '醫療', mono: '醫', hue: 9 },
  { id: 'financial',     label: '金融', mono: '融', hue: 2 },
  { id: 'other',         label: '其他', mono: '他', hue: 10 },
  { id: 'settle',        label: '還款', mono: '↺', hue: 7 },
]

export const CATEGORIES: Category[] = PALETTE.map(({ hue, ...c }) => {
  const h = categoryHue(hue)
  return { ...c, ...h, chart: h.color }
})

const BY_ID = Object.fromEntries(CATEGORIES.map(c => [c.id, c])) as Record<CategoryId, Category>
const OTHER = BY_ID.other

// Own keys only: BY_ID is a plain object, so the `in` operator or `BY_ID[id]` would
// also match Object.prototype ('constructor', '__proto__', 'toString' …) and
// let a non-category through validation and onto a blank chip (#1534).
export function getCategory(id: string): Category {
  return Object.hasOwn(BY_ID, id) ? BY_ID[id as CategoryId] : OTHER
}

export function isValidCategoryId(id: string): boolean {
  return Object.hasOwn(BY_ID, id)
}

/**
 * Ids that may be stored in an expense `category` column: every id except
 * 'settle', which is only synthesized for feed rows (#1541).
 *
 * The DB enforces the same set with CHECK constraints (drizzle/0084_category_check.sql);
 * `__tests__/categoryCheckDrift.test.ts` fails when this list and the SQL disagree.
 * Adding a category id therefore needs a migration that widens the CHECKs.
 */
export function isWritableExpenseCategory(id: string): boolean {
  return isValidCategoryId(id) && id !== 'settle'
}

// Categories shown in Add sheet (excludes 'settle' — auto-applied for settlements only)
export const PICKABLE_CATEGORIES = CATEGORIES.filter(c => c.id !== 'settle')
