import { categoryHue } from './colors'

export type IncomeCategoryId =
  | 'salary' | 'bonus' | 'maturity' | 'dividend' | 'survival_annuity' | 'claim'
  | 'gift' | 'refund' | 'sidehustle' | 'other'

export interface IncomeCategory {
  id: IncomeCategoryId
  label: string
  mono: string
  /** Primary identity color — donut slice / chart accent. Chip `tint` is
   *  derived from this (see issue #149). */
  color: string
  tint: string
  ink: string
  /** Alias of `color` — keeps existing chart callsites working. */
  chart: string
}

/**
 * Single source of truth for income category colors. Mirrors `categories.ts`:
 * one primary `color`, derived `tint`, manually picked `ink`.
 */
// `hue` reuses the 1..10 category palette slots (--cat-N); income and expense
// categories never share one chart.
const PALETTE: Array<Pick<IncomeCategory, 'id' | 'label' | 'mono'> & { hue: number }> = [
  { id: 'salary',           label: '薪水',     mono: '薪', hue: 3 },
  { id: 'bonus',            label: '獎金',     mono: '獎', hue: 2 },
  { id: 'maturity',         label: '滿期還本', mono: '期', hue: 4 },
  // v0.15.0 #132 — 生存金型儲蓄險 / 分紅保單 cash-flow buckets, sit
  // alongside 'maturity' so SavingsView can fold all three into 「已拿回」.
  { id: 'dividend',         label: '分紅',     mono: '分', hue: 8 },
  { id: 'survival_annuity', label: '生存金',   mono: '生', hue: 9 },
  { id: 'claim',            label: '保險理賠', mono: '賠', hue: 6 },
  { id: 'gift',             label: '紅包禮金', mono: '紅', hue: 1 },
  { id: 'refund',           label: '退稅',     mono: '退', hue: 5 },
  { id: 'sidehustle',       label: '副業',     mono: '副', hue: 7 },
  { id: 'other',            label: '其他',     mono: '其', hue: 10 },
]

// The DB enforces this id set with CHECK constraints (drizzle/0084_category_check.sql);
// __tests__/categoryCheckDrift.test.ts fails when they disagree, so a new id needs a migration.
export const INCOME_CATEGORIES: IncomeCategory[] = PALETTE.map(({ hue, ...c }) => {
  const h = categoryHue(hue)
  return { ...c, ...h, chart: h.color }
})

/**
 * v0.15.0 #132 — Categories that count as 「已拿回 (return)」 for a savings
 * insurance policy. SavingsView aggregates these and exposes per-bucket
 * breakdown when at least two are non-zero.
 *
 * Keep this list narrow on purpose — generic categories like 'claim' or
 * 'refund' are excluded because they don't represent the policy paying back
 * what was put in.
 */
export const SAVINGS_RETURN_CATEGORIES: IncomeCategoryId[] = [
  'maturity', 'dividend', 'survival_annuity',
]

const BY_ID = Object.fromEntries(INCOME_CATEGORIES.map(c => [c.id, c])) as Record<IncomeCategoryId, IncomeCategory>
const OTHER = BY_ID.other

// Own keys only — see getCategory in lib/categories.ts (#1534).
export function getIncomeCategory(id: string): IncomeCategory {
  return Object.hasOwn(BY_ID, id) ? BY_ID[id as IncomeCategoryId] : OTHER
}

export function isValidIncomeCategoryId(id: string): boolean {
  return Object.hasOwn(BY_ID, id)
}

export const PICKABLE_INCOME_CATEGORIES = INCOME_CATEGORIES
