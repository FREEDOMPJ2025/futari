import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { useState } from 'react'
import { I18nWrapper } from './_mocks/i18n'
import { zhTW } from '@/lib/i18n/locales/zh-TW'

// #1665 — baseline events for 記一筆 on the bottom-tab navigation, measured
// before the single-page-stack redesign. Real AddSheet, `track` mocked.

const h = vi.hoisted(() => ({ track: vi.fn() }))
vi.mock('@/lib/analytics/track', () => ({ track: h.track }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}))
vi.mock('@/app/(dashboard)/_components/MemberContext', () => ({
  useMember: () => ({
    viewer: { id: 'u-1', initial: 'R', avatarUrl: null, defaultSplitType: 'half' },
    partner: null,
    viewerIsA: true,
    isSolo: true,
    isPast: false,
    canAccessGuardian: false,
  }),
  whoToMemberRole: (w: 'M' | 'T') => (w === 'M' ? 'a' : 'b'),
}))
vi.mock('@/actions/transaction', () => ({
  createTransaction: vi.fn(),
  editTransaction: vi.fn(),
  softDeleteTransaction: vi.fn(),
  getDescriptionSuggestions: vi.fn(() => Promise.resolve({ ok: true, data: [] })),
  getMerchantCategory: vi.fn(() => Promise.resolve({ ok: true, data: null })),
}))
vi.mock('@/actions/tripExpense', () => ({
  createTripExpense: vi.fn(),
  editTripExpense: vi.fn(),
  softDeleteTripExpense: vi.fn(),
}))
vi.mock('@/actions/recurringExpense', () => ({ editAndConfirmPending: vi.fn() }))
vi.mock('@/actions/shortcutPending', () => ({ confirmShortcutPending: vi.fn() }))
vi.mock('@/actions/asset', () => ({
  loadAsset: vi.fn(() => Promise.resolve(null)),
  loadAssetsForPicker: vi.fn(() => Promise.resolve([])),
}))

import { createTransaction } from '@/actions/transaction'
import { AddSheet, type AddSheetInitial } from '@/app/(dashboard)/dashboard/_components/AddSheet'
import { ADD_SHEET_CREATE_ENTRIES, addSheetPage } from '@/lib/analytics/addSheet'

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  if (!Element.prototype.scrollTo) Element.prototype.scrollTo = () => {}
})
afterAll(() => {
  vi.unstubAllGlobals()
})
beforeEach(() => {
  h.track.mockClear()
  vi.mocked(createTransaction).mockReset()
  vi.mocked(createTransaction).mockResolvedValue({ ok: true, data: { isFirstTransaction: false } } as never)
  window.history.pushState({}, '', '/dashboard')
})
afterEach(() => {
  vi.useRealTimers()
})

const EDIT: AddSheetInitial = {
  id: 'tx-secret-id',
  amount: 777,
  description: 'secret note',
  category: 'dining',
  splitType: 'all_mine',
  splitRatioA: null,
  payerId: 'u-1',
  transactedAt: '2026-01-02T00:00:00.000Z',
}

type SheetProps = Partial<Parameters<typeof AddSheet>[0]>

/** Opens on mount; cancel / save close it the way a real host does. */
function Host(props: SheetProps) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button onClick={() => setOpen(true)}>reopen</button>
      <AddSheet open={open} onClose={() => setOpen(false)} {...props} />
    </>
  )
}

function renderHost(props: SheetProps = {}) {
  return render(
    <I18nWrapper>
      <Host {...props} />
    </I18nWrapper>,
  )
}

const events = (name: string) => h.track.mock.calls.filter(([n]) => n === name).map(([, p]) => p as Record<string, unknown>)

describe('add_sheet_opened — entry per call site (#1665)', () => {
  it.each(ADD_SHEET_CREATE_ENTRIES)('create mode passes entry=%s through', (entry) => {
    renderHost({ entry })
    expect(events('add_sheet_opened')).toEqual([
      expect.objectContaining({ entry, page: '/dashboard' }),
    ])
  })

  it('create mode without an entry is "unknown" (the structural test below keeps real call sites off it)', () => {
    renderHost()
    expect(events('add_sheet_opened')[0]).toMatchObject({ entry: 'unknown' })
  })

  it('edit mode is row_edit, whatever entry the host passes', () => {
    renderHost({ initial: EDIT, entry: 'fab' })
    expect(events('add_sheet_opened')[0]).toMatchObject({ entry: 'row_edit' })
  })

  it('a recurring pending card is pending_recurring; a Shortcut card is pending_shortcut', () => {
    const a = renderHost({ initial: EDIT, pendingExpenseId: 'p-1' })
    expect(events('add_sheet_opened')[0]).toMatchObject({ entry: 'pending_recurring' })
    a.unmount()
    h.track.mockClear()
    renderHost({ initial: EDIT, shortcutPendingId: 's-1' })
    expect(events('add_sheet_opened')[0]).toMatchObject({ entry: 'pending_shortcut' })
  })

  it.each([
    ['/dashboard', '/dashboard'],
    ['/records', '/records'],
    ['/settings/currency', '/settings/currency'],
    ['/trips/6f1c2a9e-1111-4222-8333-444455556666', '/trips/[id]'],
    ['/assets/6f1c2a9e-1111-4222-8333-444455556666', '/assets/[id]'],
    ['/somewhere/else', 'other'],
  ])('page for %s is %s (a template, never the real id)', (pathname, page) => {
    expect(addSheetPage(pathname)).toBe(page)
    window.history.pushState({}, '', pathname)
    renderHost({ entry: 'fab' })
    expect(events('add_sheet_opened')[0]).toMatchObject({ page })
    expect(JSON.stringify(h.track.mock.calls)).not.toContain('6f1c2a9e')
  })
})

describe('add_sheet_closed (#1665)', () => {
  it('cancel straight away: saved=false, had_input=false, ms_open from the clock', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    renderHost({ entry: 'fab' })
    act(() => { vi.advanceTimersByTime(1500) })
    fireEvent.click(screen.getAllByRole('button', { name: zhTW.common.cancel })[0])

    expect(events('add_sheet_closed')).toEqual([
      expect.objectContaining({ entry: 'fab', page: '/dashboard', saved: false, had_input: false, ms_open: 1500 }),
    ])
  })

  it('typing then cancelling: had_input=true, saved=false', async () => {
    renderHost({ entry: 'fab' })
    await waitFor(() => expect(screen.getByLabelText(zhTW.addSheet.amount)).toBeInTheDocument())
    // Let the dirty baseline settle (it is taken two commits after open).
    await act(async () => { await Promise.resolve() })
    fireEvent.change(screen.getByLabelText(zhTW.addSheet.amount), { target: { value: '777' } })
    fireEvent.click(screen.getAllByRole('button', { name: zhTW.common.cancel })[0])

    expect(events('add_sheet_closed')[0]).toMatchObject({ saved: false, had_input: true })
  })

  it('typing then erasing still counts as input', async () => {
    renderHost({ entry: 'fab' })
    await act(async () => { await Promise.resolve() })
    const amount = screen.getByLabelText(zhTW.addSheet.amount)
    fireEvent.change(amount, { target: { value: '777' } })
    fireEvent.change(amount, { target: { value: '' } })
    fireEvent.click(screen.getAllByRole('button', { name: zhTW.common.cancel })[0])

    expect(events('add_sheet_closed')[0]).toMatchObject({ had_input: true })
  })

  it('a successful save closes with saved=true; exactly one pair', async () => {
    renderHost({ entry: 'empty_state', prefilledAmount: 120, prefilledDescription: 'secret note' })
    await waitFor(() => expect((screen.getByLabelText(zhTW.addSheet.amount) as HTMLInputElement).value).toBe('120'))
    fireEvent.click(screen.getByRole('button', { name: zhTW.common.save }))

    await waitFor(() => expect(events('add_sheet_closed')).toHaveLength(1))
    expect(events('add_sheet_closed')[0]).toMatchObject({ entry: 'empty_state', saved: true })
    expect(events('add_sheet_opened')).toHaveLength(1)
  })

  it('a failed save leaves the sheet open and sends no closing event', async () => {
    vi.mocked(createTransaction).mockResolvedValue({ ok: false, code: 'unexpected' } as never)
    renderHost({ entry: 'fab', prefilledAmount: 120, prefilledDescription: 'x' })
    await waitFor(() => expect((screen.getByLabelText(zhTW.addSheet.amount) as HTMLInputElement).value).toBe('120'))
    fireEvent.click(screen.getByRole('button', { name: zhTW.common.save }))

    await waitFor(() => expect(createTransaction).toHaveBeenCalled())
    await act(async () => { await Promise.resolve() })
    expect(events('add_sheet_closed')).toHaveLength(0)
    expect(events('add_sheet_opened')).toHaveLength(1)
  })

  it('open → close → open again is two pairs, each with its own open_id', async () => {
    renderHost({ entry: 'fab' })
    fireEvent.click(screen.getAllByRole('button', { name: zhTW.common.cancel })[0])
    fireEvent.click(screen.getByText('reopen'))
    fireEvent.click(screen.getAllByRole('button', { name: zhTW.common.cancel })[0])

    const opened = events('add_sheet_opened')
    const closed = events('add_sheet_closed')
    expect(opened).toHaveLength(2)
    expect(closed).toHaveLength(2)
    expect(opened[0].open_id).toBe(closed[0].open_id)
    expect(opened[1].open_id).toBe(closed[1].open_id)
    expect(opened[0].open_id).not.toBe(opened[1].open_id)
  })

  it('unmounting while open closes the pair once (saved=false)', () => {
    const r = renderHost({ entry: 'fab' })
    r.unmount()
    expect(events('add_sheet_closed')).toEqual([expect.objectContaining({ saved: false })])
  })
})

describe('privacy: payload keys (#1665)', () => {
  const OPENED_KEYS = ['entry', 'open_id', 'page']
  const CLOSED_KEYS = ['entry', 'had_input', 'ms_open', 'open_id', 'page', 'saved']

  it('carries only whitelisted keys of enum / boolean / number values — nothing the user typed or the record id', async () => {
    renderHost({ initial: EDIT })
    await act(async () => { await Promise.resolve() })
    fireEvent.change(screen.getByLabelText(zhTW.addSheet.amount), { target: { value: '888' } })
    fireEvent.click(screen.getAllByRole('button', { name: zhTW.common.cancel })[0])

    const opened = events('add_sheet_opened')[0]
    const closed = events('add_sheet_closed')[0]
    expect(Object.keys(opened).sort()).toEqual(OPENED_KEYS)
    expect(Object.keys(closed).sort()).toEqual(CLOSED_KEYS)
    const wire = JSON.stringify(h.track.mock.calls)
    for (const secret of ['777', '888', 'secret note', 'tx-secret-id', 'dining']) {
      expect(wire).not.toContain(secret)
    }
  })
})

// Structural: every place that mounts AddSheet says where it was opened from.
// Failure looks like: events for that page arrive as entry="unknown".
describe('every AddSheet mount passes entry (#1665)', () => {
  function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name === '.next') continue
      const p = join(dir, name)
      if (statSync(p).isDirectory()) walk(p, out)
      else if (/\.tsx$/.test(name)) out.push(p)
    }
    return out
  }
  const root = join(__dirname, '..')
  const mounts: { file: string; tag: string }[] = []
  for (const dir of ['app', 'components']) {
    for (const file of walk(join(root, dir))) {
      const src = readFileSync(file, 'utf8')
      for (const m of src.matchAll(/<AddSheet\b[\s\S]*?\/>/g)) mounts.push({ file: file.slice(root.length + 1), tag: m[0] })
    }
  }

  it('finds the known mount sites', () => {
    // 13 mounts across 12 files today; a drop means a mount moved to a spelling the grep misses.
    expect(mounts.length).toBe(13)
  })

  it('every create-capable mount has entry=; the only exception is the edit-only mount on the trip page', () => {
    const without = mounts.filter((m) => !/\bentry=/.test(m.tag))
    expect(without.map((m) => [m.file, /open=\{expenseEditInitial !== null\}/.test(m.tag)])).toEqual([
      ['app/(dashboard)/trips/[id]/_components/TripDetailClient.tsx', true],
    ])
  })

  it('every entry= value is a known create entry, a variable of that type, or the Dashboard expression', () => {
    for (const m of mounts) {
      const lit = m.tag.match(/\bentry="([^"]+)"/)
      if (lit) expect(ADD_SHEET_CREATE_ENTRIES as readonly string[]).toContain(lit[1])
    }
  })

  it('each host assigns the entries for exactly the buttons it has', () => {
    // file -> sorted entry literals set by its buttons (the AddSheet `entry=` literal counts too).
    const expected: Record<string, string[]> = {
      'app/(dashboard)/dashboard/_components/Dashboard.tsx': ['empty_state', 'fab', 'quick_add'],
      'app/(dashboard)/records/_components/RecordsList.tsx': ['fab'],
      'app/(dashboard)/settings/currency/_components/CurrencySettings.tsx': ['fab'],
      'app/(dashboard)/trips/[id]/_components/TripDetailClient.tsx': ['fab'],
      'app/(dashboard)/assets/[id]/_components/AssetDetailClient.tsx': ['aibutsu_hint', 'car_other_expense', 'fab'],
      'app/(dashboard)/assets/[id]/_components/ChildDetailClient.tsx': ['aibutsu_hint', 'fab'],
      'app/(dashboard)/assets/[id]/_components/HouseDetailClient.tsx': ['aibutsu_hint', 'fab'],
      'app/(dashboard)/assets/[id]/_components/PetDetailClient.tsx': ['aibutsu_hint', 'fab'],
      'app/(dashboard)/assets/[id]/_components/PlantDetailClient.tsx': ['aibutsu_hint', 'fab'],
      'app/(dashboard)/assets/[id]/_components/TemplateAssetDetailClient.tsx': ['aibutsu_hint', 'fab'],
      'app/(dashboard)/assets/[id]/_components/InsuranceDetailClientLegacy.tsx': ['fab'],
      'app/(dashboard)/assets/[id]/_components/insurance/SavingsView.tsx': ['fab'],
    }
    const actual: Record<string, string[]> = {}
    for (const file of walk(join(root, 'app'))) {
      const src = readFileSync(file, 'utf8')
      const found = new Set<string>()
      for (const m of src.matchAll(/(?:setAddEntry\('|<AddSheet\s+entry=\"|kind: 'add'[^}]*?entry: ')([a-z_]+)['\"]/g)) found.add(m[1])
      if (found.size) actual[file.slice(root.length + 1)] = [...found].sort()
    }
    expect(actual).toEqual(expected)
  })
})
