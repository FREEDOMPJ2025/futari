import { describe, expect, it, vi } from 'vitest'
import { partner, viewer } from './_mocks/splitFlipForms'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { createFuelLog, editFuelLog } from '@/actions/fuelLog'
import { createRule, editAndConfirmPending, updateRule } from '@/actions/recurringExpense'
import { confirmShortcutPending } from '@/actions/shortcutPending'
import { createTransaction, editTransaction } from '@/actions/transaction'
import { editTripExpense } from '@/actions/tripExpense'
import { RecurringRuleSheet } from '@/app/(dashboard)/_components/RecurringRuleSheet'
import { NewFuelLog } from '@/app/(dashboard)/assets/[id]/_components/NewFuelLog'
import { AddSheet, type AddSheetInitial } from '@/app/(dashboard)/dashboard/_components/AddSheet'
import { ToastProvider } from '@/components/Toast'
import { formatLedgerAmount } from '@/lib/currency'
import { TranslationsProvider } from '@/lib/i18n/client'
import { zhTW as t } from '@/lib/i18n/locales/zh-TW'
import type { RecurringExpenseRuleView } from '@/lib/recurringMemberLink'
import { flipStoredSplitOnPayerChange } from '@/lib/splitPayerFlip'
import { I18nWrapper } from './_mocks/i18n'
import { splitFlipLocales } from './_mocks/splitFlipLocales'

const amount = 1000
const isoDate = '2026-10-05T04:00:00.000Z'
const initialExpense: AddSheetInitial = {
  id: 'tx-1', amount, description: 'Train', category: 'transit',
  splitType: 'all_mine', splitRatioA: null, payerId: partner.id, transactedAt: isoDate,
}
const initialRule: RecurringExpenseRuleView = {
  id: 'rule-1', amount, description: 'Gym', category: 'housing',
  splitType: 'all_mine', splitRatioA: null, paidBy: partner.id, paidByIsFormer: false,
  formerLabel: false, assetId: null, intervalMonths: 1, dayOfMonth: 5,
  startsOn: '2026-10-05', endsOn: null, nextOccurrenceAt: '2026-10-05', pausedAt: null,
}
const car = {
  id: 'car-1', name: 'Car', fuelType: '95', primaryUserId: viewer.id, primaryUserIsFormer: false,
} as const

function payerRadio(payer: 'M' | 'T', strings = t) {
  return within(screen.getByRole('radiogroup', { name: strings.payerToggle.label }))
    .getByRole('radio', { name: payer === 'M' ? strings.common.me : strings.common.partner })
}

function splitRadio(label: string, strings = t) {
  return within(screen.getByRole('radiogroup', { name: strings.splitTypeSelector.groupAriaLabel }))
    .getByRole('radio', { name: (name) => name.startsWith(label + ' ') })
}

async function save(label = t.common.save) {
  const button = screen.getByRole('button', { name: label })
  expect(button).toBeEnabled()
  await act(async () => { fireEvent.click(button) })
}

function renderAdd() {
  render(
    <AddSheet open onClose={vi.fn()} prefilledAmount={amount} prefilledCategory="transit" prefilledDescription="Train" />,
    { wrapper: I18nWrapper },
  )
}

function renderRule(initial?: RecurringExpenseRuleView) {
  render(
    <ToastProvider>
      <RecurringRuleSheet type="expense" open onClose={vi.fn()} onMutated={vi.fn()} initial={initial} />
    </ToastProvider>,
    { wrapper: I18nWrapper },
  )
  if (!initial) {
    fireEvent.change(screen.getByLabelText(t.recurringExpense.sheet.amountLabel), { target: { value: String(amount) } })
    fireEvent.change(screen.getByPlaceholderText(t.recurringExpense.sheet.descriptionPlaceholder), { target: { value: 'Gym' } })
  }
}

function renderFuel(primaryUserId: string | null) {
  render(
    <NewFuelLog open mode="create" onClose={vi.fn()} lastOdometer={null} car={{ ...car, primaryUserId }} />,
    { wrapper: I18nWrapper },
  )
  const [liters, odometer, cost] = screen.getAllByRole('spinbutton')
  fireEvent.change(liters, { target: { value: '30' } })
  fireEvent.change(odometer, { target: { value: '12000' } })
  fireEvent.change(cost, { target: { value: String(amount) } })
}

describe.each([
  { form: 'AddSheet', openForm: renderAdd, action: createTransaction, payerField: 'payerId', saveLabel: t.common.save },
  { form: 'RecurringRuleSheet', openForm: renderRule, action: createRule, payerField: 'paidBy', saveLabel: t.common.save },
  { form: 'NewFuelLog', openForm: () => renderFuel(viewer.id), action: createFuelLog, payerField: 'paidBy', saveLabel: t.assetDetail.fuelLog.submit },
])('$form manual payer changes', ({ openForm, action, payerField, saveLabel }) => {
  it.each([
    { label: t.splitType.allMine, splitType: 'all_theirs' },
    { label: t.splitType.allPartners, splitType: 'all_mine' },
  ])('keeps "$label" selected and saves $splitType with the partner as payer', async ({ label, splitType }) => {
    openForm()
    expect(payerRadio('M')).toBeChecked()
    fireEvent.click(splitRadio(label))
    fireEvent.click(payerRadio('T'))
    expect(splitRadio(label)).toBeChecked()
    fireEvent.click(payerRadio('T'))
    expect(splitRadio(label)).toBeChecked()
    await save(saveLabel)
    expect(action).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ [payerField]: partner.id, splitType }))
  })

  it('restores the stored split on M → T → M', async () => {
    openForm()
    fireEvent.click(splitRadio(t.splitType.allMine))
    fireEvent.click(payerRadio('T'))
    expect(splitRadio(t.splitType.allMine)).toBeChecked()
    fireEvent.click(payerRadio('M'))
    expect(splitRadio(t.splitType.allMine)).toBeChecked()
    await save(saveLabel)
    expect(action).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      [payerField]: viewer.id, splitType: 'all_mine',
    }))
  })
})

it('keeps the partner car owner as the sole cost bearer when the viewer pays', async () => {
  renderFuel(partner.id)
  expect(payerRadio('T')).toBeChecked()
  expect(splitRadio(t.splitType.allPartners)).toBeChecked()
  fireEvent.click(payerRadio('M'))
  expect(splitRadio(t.splitType.allPartners)).toBeChecked()
  await save(t.assetDetail.fuelLog.submit)
  expect(createFuelLog).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    paidBy: viewer.id, splitType: 'all_theirs',
  }))
})

describe.each([
  { form: 'AddSheet', openForm: renderAdd, action: createTransaction, payerField: 'payerId' },
  { form: 'RecurringRuleSheet', openForm: renderRule, action: createRule, payerField: 'paidBy' },
])('$form weighted split', ({ openForm, action, payerField }) => {
  it('keeps the slider at 63 and saves the same ratio after switching payer', async () => {
    openForm()
    fireEvent.click(splitRadio(t.splitType.even))
    const slider = screen.getByRole('slider', { name: t.splitTypeSelector.ratioAriaLabel })
    fireEvent.change(slider, { target: { value: '63' } })
    fireEvent.click(payerRadio('T'))
    expect(splitRadio(t.splitType.weighted)).toBeChecked()
    expect(slider).toHaveValue('63')
    await save()
    expect(action).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      [payerField]: partner.id, splitType: 'weighted', splitRatioA: 63,
    }))
  })
})

it.each([
  { form: 'RecurringRuleSheet', openForm: renderRule, action: createRule, saveLabel: t.common.save },
  { form: 'NewFuelLog', openForm: () => renderFuel(null), action: createFuelLog, saveLabel: t.assetDetail.fuelLog.submit },
])('$form keeps half selected and saves half with the new payer', async ({ openForm, action, saveLabel }) => {
  openForm()
  expect(splitRadio(t.splitType.even)).toBeChecked()
  fireEvent.click(payerRadio('T'))
  expect(splitRadio(t.splitType.even)).toBeChecked()
  expect(screen.getByRole('slider', { name: t.splitTypeSelector.ratioAriaLabel })).toHaveValue('50')
  await save(saveLabel)
  expect(action).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ paidBy: partner.id, splitType: 'half' }))
})

describe.each([
  { payer: 'T', splitType: 'all_mine', paidBy: partner.id },
  { payer: 'M', splitType: 'all_theirs', paidBy: viewer.id },
] as const)('existing partner-paid all_mine submitted with payer $payer', ({ payer, splitType, paidBy }) => {
  function checkLoadedSelection() {
    expect(payerRadio('T')).toBeChecked()
    expect(splitRadio(t.splitType.allPartners)).toBeChecked()
    if (payer === 'M') fireEvent.click(payerRadio('M'))
    expect(splitRadio(t.splitType.allPartners)).toBeChecked()
  }

  it('edits a cash transaction', async () => {
    render(<AddSheet open onClose={vi.fn()} initial={initialExpense} />, { wrapper: I18nWrapper })
    checkLoadedSelection()
    await save(t.common.update)
    expect(editTransaction).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      oldId: initialExpense.id, payerId: paidBy, splitType,
    }))
  })

  it('edits a trip expense', async () => {
    const initial = { ...initialExpense, kind: 'trip-expense', tripId: 'trip-1' } as const
    render(<AddSheet open onClose={vi.fn()} initial={initial} />, { wrapper: I18nWrapper })
    checkLoadedSelection()
    await save(t.common.update)
    expect(editTripExpense).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      tripId: initial.tripId, paidBy, splitType,
    }))
  })

  it('confirms a pending recurring expense', async () => {
    render(
      <AddSheet open onClose={vi.fn()} initial={initialExpense} pendingExpenseId="pending-1" />,
      { wrapper: I18nWrapper },
    )
    checkLoadedSelection()
    await save()
    expect(editAndConfirmPending).toHaveBeenCalledExactlyOnceWith({
      pendingId: 'pending-1', overrides: expect.objectContaining({ paidBy, splitType }),
    })
  })

  it('confirms a pending shortcut expense', async () => {
    render(
      <AddSheet open onClose={vi.fn()} initial={initialExpense} shortcutPendingId="shortcut-1" />,
      { wrapper: I18nWrapper },
    )
    checkLoadedSelection()
    await save()
    expect(confirmShortcutPending).toHaveBeenCalledExactlyOnceWith('shortcut-1', expect.objectContaining({
      paidBy, splitType,
    }))
  })

  it('edits a recurring expense rule', async () => {
    renderRule(initialRule)
    checkLoadedSelection()
    await save()
    expect(updateRule).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: initialRule.id, paidBy, splitType }))
  })

  it('edits a fuel log', async () => {
    render(
      <NewFuelLog
        open mode="edit" onClose={vi.fn()} lastOdometer={null} car={car}
        initial={{
          fuelLogId: 'fuel-1', transactionId: 'tx-1', liters: '30', odometer: 12000,
          station: null, fuelType: '95', loggedAt: isoDate, cost: amount,
          paidBy: partner.id, splitType: 'all_mine',
        }}
      />,
      { wrapper: I18nWrapper },
    )
    checkLoadedSelection()
    await save(t.common.update)
    expect(editFuelLog).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: 'fuel-1', paidBy, splitType,
    }))
  })
})

describe.each([
  { payer: 'M', paidBy: viewer.id, splitType: 'all_mine' },
  { payer: 'T', paidBy: partner.id, splitType: 'all_theirs' },
] as const)('former payer resolved by choosing $payer', ({ payer, paidBy, splitType }) => {
  function resolvePayer() {
    expect(payerRadio('M')).not.toBeChecked()
    expect(payerRadio('T')).not.toBeChecked()
    expect(splitRadio(t.splitType.allMine)).toBeChecked()
    fireEvent.click(payerRadio(payer))
    expect(payerRadio(payer)).toBeChecked()
    expect(splitRadio(t.splitType.allMine)).toBeChecked()
  }

  it('uses the displayed viewer perspective in AddSheet', async () => {
    render(
      <AddSheet open onClose={vi.fn()} initial={{ ...initialExpense, payerId: null, payerFormer: true }} pendingExpenseId="pending-1" />,
      { wrapper: I18nWrapper },
    )
    resolvePayer()
    await save()
    expect(editAndConfirmPending).toHaveBeenCalledExactlyOnceWith({
      pendingId: 'pending-1', overrides: expect.objectContaining({ paidBy, splitType }),
    })
  })

  it('uses the displayed viewer perspective in RecurringRuleSheet', async () => {
    renderRule({ ...initialRule, paidBy: null, paidByIsFormer: true })
    resolvePayer()
    await save()
    expect(updateRule).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ paidBy, splitType }))
  })
})

describe.each(splitFlipLocales)('AddSheet with locale $locale', ({ locale, t: strings }) => {
  it.each([amount, undefined])('updates the checked card accessible name after switching with amount %s', (prefilledAmount) => {
    render(
      <TranslationsProvider value={strings} locale={locale}>
        <AddSheet open onClose={vi.fn()} prefilledAmount={prefilledAmount} />
      </TranslationsProvider>,
    )
    fireEvent.click(splitRadio(strings.splitType.allMine, strings))
    expect(splitRadio(strings.splitType.allMine, strings)).toHaveAccessibleName(
      `${strings.splitType.allMine} ${strings.splitTypeSelector.allMineSelfPaid}`,
    )
    fireEvent.click(payerRadio('T', strings))
    const sts = strings.splitTypeSelector
    const subtitle = prefilledAmount
      ? sts.allTheirsPartnerPaid.replace('{amount}', formatLedgerAmount(prefilledAmount, 'twd'))
      : sts.allTheirsPartnerNoAmount
    const radio = splitRadio(strings.splitType.allMine, strings)
    expect(radio).toBeChecked()
    expect(radio).toHaveAccessibleName(`${strings.splitType.allMine} ${subtitle}`)
  })
})

describe('flipStoredSplitOnPayerChange', () => {
  it.each([
    ['all_mine', 'all_theirs'],
    ['all_theirs', 'all_mine'],
    ['weighted', 'weighted'],
    ['half', 'half'],
  ] as const)('preserves or flips %s to %s depending on the payer', (split, flipped) => {
    expect(flipStoredSplitOnPayerChange('M', 'M', split)).toBe(split)
    expect(flipStoredSplitOnPayerChange('T', 'T', split)).toBe(split)
    expect(flipStoredSplitOnPayerChange('M', 'T', split)).toBe(flipped)
    expect(flipStoredSplitOnPayerChange('T', 'M', split)).toBe(flipped)
    expect(flipStoredSplitOnPayerChange('T', 'M', flipped)).toBe(split)
    expect(flipStoredSplitOnPayerChange('M', 'T', flipped)).toBe(split)
  })
})
