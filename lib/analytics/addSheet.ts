'use client'

import { useEffect, useRef } from 'react'
import { track } from '@/lib/analytics/track'

/**
 * #1665 — baseline events for 記一筆 (`AddSheet`), measured on the bottom-tab
 * navigation BEFORE it is replaced by a single-page stack, so the redesign can
 * be compared on records per person per day, quick-cancel rate (closed within
 * 3 s with no input) and wrong-neighbour rate (quick-cancel A, then open B
 * within 5 s).
 *
 * - `add_sheet_opened`  { entry, page, open_id }
 * - `add_sheet_closed`  { entry, page, open_id, saved, ms_open, had_input }
 *
 * `open_id` is a random per-open string that pairs the two events of one
 * open/close. `entry` / `page` are repeated on the closing event so rates per
 * entry need no join.
 *
 * Privacy: every value here is an enum member, a boolean or a duration. Never
 * add the amount, description, notes, category, record / asset / trip / ledger
 * id. `page` is a route TEMPLATE (`/assets/[id]`), never the real pathname.
 * `tests/add-sheet-tracking-1665.test.tsx` pins the property keys.
 *
 * Failure looks like: nothing. Events just stop arriving for one entry, or
 * arrive with `entry: 'unknown'` (a call site that opens AddSheet without
 * passing `entry`) — the structural test in that file is the only thing that
 * turns red.
 */

/** Where a create-mode open came from. One value per distinct button. */
export const ADD_SHEET_CREATE_ENTRIES = [
  /** The bottom-nav centre "+" (every page that mounts BottomNav with an AddSheet). */
  'fab',
  /** The "記一筆" button in the dashboard's empty ledger card. */
  'empty_state',
  /** The CTA inside the aibutsu hint card on an asset detail page. */
  'aibutsu_hint',
  /** The "+ 其他支出" button in a (non-electric) car's timeline header. */
  'car_other_expense',
  /** iOS Shortcut / `#add=` link (QuickAddProvider). */
  'quick_add',
] as const
export type AddSheetCreateEntry = (typeof ADD_SHEET_CREATE_ENTRIES)[number]

/** Every `entry` value that can reach PostHog. The last four are derived inside AddSheet. */
export type AddSheetEntry =
  | AddSheetCreateEntry
  | 'row_edit'
  | 'pending_recurring'
  | 'pending_shortcut'
  | 'unknown'

/** Route templates AddSheet is mounted on; anything else is `other`. */
export type AddSheetPage =
  | '/dashboard'
  | '/records'
  | '/settings/currency'
  | '/trips/[id]'
  | '/assets/[id]'
  | 'other'

/** Pathname → route template. Never returns a real id. */
export function addSheetPage(pathname: string): AddSheetPage {
  if (pathname === '/dashboard') return '/dashboard'
  if (pathname === '/records') return '/records'
  if (pathname === '/settings/currency') return '/settings/currency'
  if (/^\/trips\/[^/]+$/.test(pathname)) return '/trips/[id]'
  if (/^\/assets\/[^/]+$/.test(pathname)) return '/assets/[id]'
  return 'other'
}

/**
 * Edit / pending modes say where they came from themselves; only create mode
 * needs the caller's `entry`. A create-mode open without one is `unknown`.
 */
export function resolveAddSheetEntry(args: {
  entry?: AddSheetCreateEntry
  hasInitial: boolean
  pendingExpenseId?: string
  shortcutPendingId?: string
}): AddSheetEntry {
  if (args.shortcutPendingId) return 'pending_shortcut'
  if (args.pendingExpenseId) return 'pending_recurring'
  if (args.hasInitial) return 'row_edit'
  return args.entry ?? 'unknown'
}

function newOpenId(): string {
  return Math.random().toString(36).slice(2, 10)
}

/**
 * Sends one `add_sheet_opened` / `add_sheet_closed` pair per open → close.
 * The closing event is the effect cleanup, so it fires exactly once whether the
 * sheet closes (save, cancel, backdrop, Escape, system Back) or the page
 * unmounts under it; a failed save leaves the sheet open and sends nothing.
 *
 * `saved` is true only when `markSaved()` ran before the close (a successful
 * create / edit write). A delete, a lost partner race and every dismissal are
 * `saved: false`. `had_input` is "the form differed from its opening state at
 * any point", so typing and then erasing still counts.
 */
export function useAddSheetTracking(args: {
  open: boolean
  entry: AddSheetEntry
  isDirty: () => boolean
}): { markSaved: () => void } {
  const { open, entry, isDirty } = args
  const entryRef = useRef(entry)
  const savedRef = useRef(false)
  const hadInputRef = useRef(false)

  useEffect(() => {
    entryRef.current = entry
  })

  // Every commit while open: input can come and go between two renders.
  useEffect(() => {
    if (open && isDirty()) hadInputRef.current = true
  })

  useEffect(() => {
    if (!open) return
    const startedAt = Date.now()
    const openId = newOpenId()
    const openEntry = entryRef.current
    const page = addSheetPage(window.location.pathname)
    savedRef.current = false
    hadInputRef.current = false
    track('add_sheet_opened', { entry: openEntry, page, open_id: openId })
    return () => {
      if (isDirty()) hadInputRef.current = true
      track('add_sheet_closed', {
        entry: openEntry,
        page,
        open_id: openId,
        saved: savedRef.current,
        ms_open: Date.now() - startedAt,
        had_input: hadInputRef.current,
      })
    }
  }, [open, isDirty])

  return { markSaved: () => { savedRef.current = true } }
}
