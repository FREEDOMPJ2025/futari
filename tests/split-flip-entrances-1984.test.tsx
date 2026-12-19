import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createFuelLog } from '@/actions/fuelLog'
import { createRule } from '@/actions/recurringExpense'
import { createTransaction } from '@/actions/transaction'
import { RecurringRuleSheet } from '@/app/(dashboard)/_components/RecurringRuleSheet'
import { NewFuelLog } from '@/app/(dashboard)/assets/[id]/_components/NewFuelLog'
import { AddSheet } from '@/app/(dashboard)/dashboard/_components/AddSheet'
import { ToastProvider } from '@/components/Toast'
import { formatLedgerAmount } from '@/lib/currency'
import { zhTW as t } from '@/lib/i18n/locales/zh-TW'
import { I18nWrapper } from './_mocks/i18n'

const viewer = { id: 'u-1', initial: 'R', avatarUrl: null, defaultSplitType: 'half' }
const partner = { id: 'u-2', initial: 'S', avatarUrl: null }
const amount = 1000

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
})

describe.each([
  { title: 'allMine', splitType: 'all_theirs' },
  { title: 'allPartners', splitType: 'all_mine' },
] as const)('partner paid, viewer selects $title', ({ title, splitType }) => {
  function selectSplitAndSave(saveLabel: string) {
    const payerGroup = within(screen.getByRole('radiogroup', { name: t.payerToggle.label }))
    const partnerRadio = payerGroup.getByRole('radio', { name: t.common.partner })
    fireEvent.click(partnerRadio)
    expect(partnerRadio).toBeChecked()

    const sts = t.splitTypeSelector
    const splitGroup = within(screen.getByRole('radiogroup', { name: sts.groupAriaLabel }))
    const mineSub = sts.allTheirsPartnerPaid.replace('{amount}', formatLedgerAmount(amount, 'twd'))
    const radios = {
      allMine: splitGroup.getByRole('radio', { name: `${t.splitType.allMine} ${mineSub}` }),
      allPartners: splitGroup.getByRole('radio', { name: `${t.splitType.allPartners} ${sts.allMinePartnerPaid}` }),
    }
    fireEvent.click(radios[title])
    expect(radios[title]).toBeChecked()
    const save = screen.getByRole('button', { name: saveLabel })
    expect(save).toBeEnabled()
    fireEvent.click(save)
  }

  it('AddSheet submits the split type and partner payer to createTransaction', async () => {
    render(
      <AddSheet open onClose={vi.fn()} prefilledAmount={amount} prefilledCategory="transit" prefilledDescription="Train" />,
      { wrapper: I18nWrapper },
    )
    selectSplitAndSave(t.common.save)
    await waitFor(() => expect(createTransaction).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      payerId: partner.id,
      splitType,
    })))
  })

  it('RecurringRuleSheet submits the split type and partner payer to createRule', async () => {
    render(
      <ToastProvider>
        <RecurringRuleSheet type="expense" open onClose={vi.fn()} onMutated={vi.fn()} />
      </ToastProvider>,
      { wrapper: I18nWrapper },
    )
    fireEvent.change(screen.getByLabelText(t.recurringExpense.sheet.amountLabel), { target: { value: String(amount) } })
    fireEvent.change(screen.getByPlaceholderText(t.recurringExpense.sheet.descriptionPlaceholder), { target: { value: 'Gym' } })
    selectSplitAndSave(t.common.save)
    await waitFor(() => expect(createRule).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      paidBy: partner.id,
      splitType,
    })))
  })

  it('NewFuelLog submits the split type and partner payer to createFuelLog', async () => {
    render(
      <NewFuelLog
        open
        mode="create"
        onClose={vi.fn()}
        lastOdometer={null}
        car={{ id: 'car-1', name: 'Car', fuelType: '95', primaryUserId: viewer.id, primaryUserIsFormer: false }}
      />,
      { wrapper: I18nWrapper },
    )
    const [liters, odometer, cost] = screen.getAllByRole('spinbutton')
    fireEvent.change(liters, { target: { value: '30' } })
    fireEvent.change(odometer, { target: { value: '12000' } })
    fireEvent.change(cost, { target: { value: String(amount) } })
    selectSplitAndSave(t.assetDetail.fuelLog.submit)
    await waitFor(() => expect(createFuelLog).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      paidBy: partner.id,
      splitType,
    })))
  })
})
