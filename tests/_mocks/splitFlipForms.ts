import { afterAll, beforeAll, beforeEach, vi } from 'vitest'
import { createFuelLog, editFuelLog } from '@/actions/fuelLog'
import { createRule, editAndConfirmPending, updateRule } from '@/actions/recurringExpense'
import { confirmShortcutPending } from '@/actions/shortcutPending'
import { createTransaction, editTransaction } from '@/actions/transaction'
import { editTripExpense } from '@/actions/tripExpense'

export const viewer = { id: 'u-1', initial: 'R', avatarUrl: null, defaultSplitType: 'half' }
export const partner = { id: 'u-2', initial: 'S', avatarUrl: null }

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}))
vi.mock('@/app/(dashboard)/_components/MemberContext', () => ({
  useMember: () => ({ viewer, partner, viewerIsA: true, isSolo: false, isPast: false, canAccessGuardian: false }),
  useBaseCurrency: () => 'twd',
  whoToMemberRole: (who: 'M' | 'T') => (who === 'M' ? 'a' : 'b'),
}))
vi.mock('@/actions/transaction', () => ({
  createTransaction: vi.fn(),
  editTransaction: vi.fn(),
  softDeleteTransaction: vi.fn(),
  getDescriptionSuggestions: vi.fn(async () => ({ ok: true, data: [] })),
  getMerchantCategory: vi.fn(async () => ({ ok: true, data: null })),
}))
vi.mock('@/actions/tripExpense', () => ({
  createTripExpense: vi.fn(),
  editTripExpense: vi.fn(),
  softDeleteTripExpense: vi.fn(),
}))
vi.mock('@/actions/shortcutPending', () => ({ confirmShortcutPending: vi.fn() }))
vi.mock('@/actions/asset', () => ({
  loadAsset: vi.fn(async () => null),
  loadAssetsForPicker: vi.fn(async () => []),
}))
vi.mock('@/actions/recurringIncome', () => ({}))
vi.mock('@/actions/recurringExpense', () => ({
  createRule: vi.fn(),
  pauseRule: vi.fn(),
  resumeRule: vi.fn(),
  softDeleteRule: vi.fn(),
  editAndConfirmPending: vi.fn(),
  updateRule: vi.fn(),
}))
vi.mock('@/actions/fuelLog', () => ({
  createFuelLog: vi.fn(),
  editFuelLog: vi.fn(),
  softDeleteFuelLog: vi.fn(),
}))

const scrollToDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTo')
beforeAll(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  if (!Element.prototype.scrollTo) {
    Object.defineProperty(Element.prototype, 'scrollTo', { configurable: true, value: vi.fn() })
  }
})
afterAll(() => {
  vi.unstubAllGlobals()
  if (scrollToDescriptor) {
    Object.defineProperty(Element.prototype, 'scrollTo', scrollToDescriptor)
  } else {
    Reflect.deleteProperty(Element.prototype, 'scrollTo')
  }
})
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(createTransaction).mockResolvedValue({ ok: true, data: { id: 'tx-1', isFirstTransaction: false } })
  vi.mocked(createRule).mockResolvedValue({ ok: true, data: { id: 'rule-1', nextOccurrenceAt: '2026-10-05' } })
  vi.mocked(createFuelLog).mockResolvedValue({ ok: true, data: { id: 'fuel-1' } })
  vi.mocked(editFuelLog).mockResolvedValue({ ok: true, data: { id: 'fuel-1' } })
  vi.mocked(editTransaction).mockResolvedValue({ ok: true, data: { id: 'tx-1' } })
  vi.mocked(updateRule).mockResolvedValue({ ok: true, data: { id: 'rule-1', nextOccurrenceAt: '2026-10-05' } })
  vi.mocked(editAndConfirmPending).mockResolvedValue({ ok: true, data: { txId: 'tx-1' } })
  vi.mocked(confirmShortcutPending).mockResolvedValue({ ok: true, data: { txId: 'tx-1' } })
  vi.mocked(editTripExpense).mockImplementation(async (input) => ({
    ok: true,
    data: {
      id: input.id,
      tripId: input.tripId,
      paidBy: input.paidBy,
      amount: input.amount,
      category: input.category,
      splitType: input.splitType,
      splitRatio: input.splitRatio ?? null,
      description: input.description ?? null,
      originalCurrency: null,
      originalAmount: null,
      transactedAt: new Date(input.transactedAt ?? '2026-10-05'),
      createdAt: new Date('2026-10-05'),
      deletedAt: null,
    },
  }))
})
