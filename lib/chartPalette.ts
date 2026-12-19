/**
 * Chart-only color tokens (issue #693, follow-up to #670 §1.2).
 *
 * These are the colors charts pick themselves rather than reading off a
 * category/asset record — the per-asset hash palette, the muted "未歸屬"
 * fallback, and the active-bar track overlay. Kept here so the donut and the
 * detail bars share one source of truth instead of duplicating raw hex.
 *
 * Category / income-category slice colors are NOT here: those live with their
 * domain definitions in `lib/categories.ts` / `lib/incomeCategories.ts`.
 */

// Stable per-asset color for the asset breakdown view. Picked from the same hue
// family as the category palette so the chart and detail bars feel coherent
// regardless of which view is active.
export const ASSET_PALETTE = [
  'var(--cat-1)', 'var(--cat-9)', 'var(--cat-5)', 'var(--cat-2)',
  'var(--cat-3)', 'var(--cat-8)', 'var(--cat-7)', 'var(--cat-4)',
] as const

// 未歸屬 (no asset) bucket — muted grey so it recedes behind named assets.
export const ASSET_NULL_COLOR = 'var(--ink-3)'

// Translucent white track behind an active detail bar, so the bar reads as
// "lit" against its own tint backdrop.
export const ACTIVE_BAR_TRACK = 'color-mix(in srgb, var(--surface) 50%, transparent)'

// ─── Daily trend chart (#747, 收支 tab) ────────────────────────────────────
// Dual-direction bars + a cumulative-net fold line. Expense points down (warm
// orange, the system's spending hue), income points up (the income-green from
// the mint palette). Deliberately a single colour per direction — the daily
// trend is a month rhythm, not a per-category breakdown, so these don't read
// off any category record.

/** Expense bar (points down): ink, per #1658 (expense = ink, never a role colour). */
export const TREND_EXPENSE_COLOR = 'var(--expense)'

/** Income bar (points up): grass green, per #1658. */
export const TREND_INCOME_COLOR = 'var(--credit)'
