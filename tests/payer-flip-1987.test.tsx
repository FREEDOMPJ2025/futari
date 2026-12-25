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
import type { ReactElement } from 'react'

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
const initialFuel = {
  fuelLogId: 'fuel-1', transactionId: 'tx-1', liters: '30', odometer: 12000,
  station: null, fuelType: '95', loggedAt: isoDate, cost: amount,
  paidBy: partner.id, splitType: 'all_mine',
} as const
const formerId = 'former-payer'

function payerRadio(payer: 'M' | 'T', strings = t) {
  return within(screen.getByRole('radiogroup', { name: strings.payerToggle.label }))
    .getByRole('radio', { name: payer === 'M' ? strings.common.me : strings.common.partner })
}

function splitRadio(label: string, strings = t) {
  return within(screen.getByRole('radiogroup', { name: strings.splitTypeSelector.groupAriaLabel }))
    .getByRole('radio', { name: (name) => name === label || name.startsWith(label + ' ') })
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

function renderFuel(primaryUserId: string | null, primaryUserIsFormer = false) {
  render(
    <NewFuelLog open mode="create" onClose={vi.fn()} lastOdometer={null} car={{ ...car, primaryUserId, primaryUserIsFormer }} />,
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

it('keeps the viewer-paid all-mine default when creating a log for a former owner’s car', async () => {
  renderFuel(null, true)
  expect(payerRadio('M')).toBeChecked()
  expect(splitRadio(t.splitType.allMine)).toBeChecked()
  await save(t.assetDetail.fuelLog.submit)
  expect(createFuelLog).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    paidBy: viewer.id, splitType: 'all_mine',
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
        initial={initialFuel}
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

type FormerEdit = {
  entry: string
  sheet: (open: boolean, former: boolean, id?: string) => ReactElement
  label: string
  action: typeof editTransaction | typeof editTripExpense | typeof editAndConfirmPending | typeof updateRule | typeof editFuelLog
  payload: (paidBy: string, splitType: string) => object
}

const formerEdits: FormerEdit[] = [
  {
    entry: 'ordinary expense', label: t.common.update, action: editTransaction,
    sheet: (open, former, id = 'tx-1') => (
      <AddSheet open={open} onClose={vi.fn()} initial={{ ...initialExpense, id, payerId: former ? formerId : partner.id }} />
    ),
    payload: (payerId, splitType) => ({ oldId: initialExpense.id, payerId, splitType }),
  },
  {
    entry: 'trip expense', label: t.common.update, action: editTripExpense,
    sheet: (open, former, id = 'tx-1') => (
      <AddSheet open={open} onClose={vi.fn()} initial={{
        ...initialExpense, id, kind: 'trip-expense', tripId: 'trip-1', payerId: former ? formerId : partner.id,
      }} />
    ),
    payload: (paidBy, splitType) => ({ tripId: 'trip-1', paidBy, splitType }),
  },
  {
    entry: 'pending recurring expense', label: t.common.save, action: editAndConfirmPending,
    sheet: (open, former, id = 'pending-1') => (
      <AddSheet open={open} onClose={vi.fn()} pendingExpenseId={id} initial={{
        ...initialExpense, id, payerFormer: former, payerId: former ? null : partner.id,
      }} />
    ),
    payload: (paidBy, splitType) => ({ pendingId: 'pending-1', overrides: expect.objectContaining({ paidBy, splitType }) }),
  },
  {
    entry: 'recurring expense rule', label: t.common.save, action: updateRule,
    sheet: (open, former, id = 'rule-1') => (
      <ToastProvider>
        <RecurringRuleSheet type="expense" open={open} onClose={vi.fn()} onMutated={vi.fn()} initial={{
          ...initialRule, id, paidByIsFormer: former, paidBy: former ? null : partner.id,
        }} />
      </ToastProvider>
    ),
    payload: (paidBy, splitType) => ({ id: initialRule.id, paidBy, splitType }),
  },
  {
    entry: 'fuel log', label: t.common.update, action: editFuelLog,
    sheet: (open, former, fuelLogId = 'fuel-1') => (
      <NewFuelLog
        open={open} mode="edit" onClose={vi.fn()} lastOdometer={null} car={car}
        initial={{ ...initialFuel, fuelLogId, paidBy: former ? formerId : partner.id }}
      />
    ),
    payload: (paidBy, splitType) => ({ id: initialFuel.fuelLogId, paidBy, splitType }),
  },
]

function expectUnselectedSplit(disabled: boolean) {
  const group = within(screen.getByRole('radiogroup', { name: t.splitTypeSelector.groupAriaLabel }))
  expect(group.getAllByRole('radio')).toHaveLength(3)
  for (const label of [t.splitType.even, t.splitType.allMine, t.splitType.allPartners]) {
    const radio = group.getByRole('radio', { name: label })
    expect(radio).not.toBeChecked()
    expect(radio.textContent).toBe(label)
    expect(radio.lastElementChild).toHaveStyle({ boxShadow: 'none' })
    if (disabled) expect(radio).toBeDisabled()
    else expect(radio).toBeEnabled()
  }
  expect(group.queryByRole('slider')).not.toBeInTheDocument()
}

async function submitDirectly(button: HTMLElement) {
  // React suppresses clicks on disabled buttons. Call the wired handler to
  // exercise the save guard independently of the button.
  const propsKey = Object.keys(button).find((key) => key.startsWith('__reactProps$'))
  if (!propsKey) throw new Error('Missing React button props')
  const { onClick } = Reflect.get(button, propsKey) as { onClick: () => void }
  await act(async () => { onClick() })
}

describe.each(formerEdits)('$entry with a former payer', ({ sheet, label, action, payload }) => {
  it.each([false, true])('requires both choices and saves the selected allocation (flip again: %s)', async (flipAgain) => {
    render(sheet(true, true), { wrapper: I18nWrapper })
    expect(payerRadio('M')).not.toBeChecked()
    expect(payerRadio('T')).not.toBeChecked()
    expectUnselectedSplit(true)
    fireEvent.click(splitRadio(t.splitType.allMine))
    const button = screen.getByRole('button', { name: label })
    expect(button).toBeDisabled()
    await submitDirectly(button)
    expect(action).not.toHaveBeenCalled()

    fireEvent.click(payerRadio('T'))
    expect(payerRadio('T')).toBeChecked()
    expectUnselectedSplit(false)
    expect(button).toBeDisabled()
    await submitDirectly(button)
    expect(action).not.toHaveBeenCalled()

    fireEvent.click(splitRadio(t.splitType.allMine))
    if (flipAgain) fireEvent.click(payerRadio('M'))
    expect(splitRadio(t.splitType.allMine)).toBeChecked()
    await save(label)
    expect(action).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(
      flipAgain ? payload(viewer.id, 'all_mine') : payload(partner.id, 'all_theirs'),
    ))
  })

  it('discards payer and split choices on reopen and when changing records', () => {
    const { rerender } = render(sheet(true, true), { wrapper: I18nWrapper })
    fireEvent.click(payerRadio('T'))
    fireEvent.click(splitRadio(t.splitType.allMine))
    rerender(sheet(false, true))
    rerender(sheet(true, true))
    expect(payerRadio('T')).not.toBeChecked()
    expectUnselectedSplit(true)

    fireEvent.click(payerRadio('M'))
    fireEvent.click(splitRadio(t.splitType.allMine))
    rerender(sheet(true, true, 'another-former-record'))
    expect(payerRadio('M')).not.toBeChecked()
    expectUnselectedSplit(true)

    rerender(sheet(true, false, 'current-payer-record'))
    expect(payerRadio('T')).toBeChecked()
    expect(splitRadio(t.splitType.allPartners)).toBeChecked()
    expect(screen.getByRole('button', { name: label })).toBeEnabled()
  })
})

it('can explicitly choose half when reassigning a former payer’s fuel log', async () => {
  const fuel = formerEdits.find(({ entry }) => entry === 'fuel log')!
  render(fuel.sheet(true, true), { wrapper: I18nWrapper })
  fireEvent.click(payerRadio('T'))
  fireEvent.click(splitRadio(t.splitType.even))
  expect(splitRadio(t.splitType.even)).toBeChecked()
  await save(t.common.update)
  expect(editFuelLog).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ paidBy: partner.id, splitType: 'half' }))
})

it('shows a save error for an ordinary weighted fuel log and saves after choosing a supported split', async () => {
  render(
    <NewFuelLog
      open mode="edit" onClose={vi.fn()} lastOdometer={null} car={car}
      initial={{ ...initialFuel, splitType: 'weighted' }}
    />,
    { wrapper: I18nWrapper },
  )
  expect(splitRadio(t.splitType.even)).toBeChecked()
  fireEvent.click(payerRadio('M'))
  expect(splitRadio(t.splitType.even)).toBeChecked()
  await save(t.common.update)
  expect(screen.getByText(t.common.error)).toBeVisible()
  expect(editFuelLog).not.toHaveBeenCalled()

  fireEvent.click(splitRadio(t.splitType.allMine))
  await save(t.common.update)
  expect(screen.queryByText(t.common.error)).not.toBeInTheDocument()
  expect(editFuelLog).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    id: initialFuel.fuelLogId, paidBy: viewer.id, splitType: 'all_mine',
  }))
})

it('starts a newly chosen ratio at the ledger default when the old payer left', async () => {
  render(
    <AddSheet open onClose={vi.fn()} groupDefaultRatioA={50} initial={{
      ...initialExpense, payerId: formerId, splitType: 'weighted', splitRatioA: 77,
    }} />,
    { wrapper: I18nWrapper },
  )
  fireEvent.click(payerRadio('T'))
  expectUnselectedSplit(false)
  fireEvent.click(splitRadio(t.splitType.even))
  const slider = screen.getByRole('slider', { name: t.splitTypeSelector.ratioAriaLabel })
  expect(slider).toHaveValue('50')
  fireEvent.change(slider, { target: { value: '63' } })
  await save(t.common.update)
  expect(editTransaction).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    payerId: partner.id, splitType: 'weighted', splitRatioA: 63,
  }))
})

describe.each(splitFlipLocales)('AddSheet with locale $locale', ({ locale, t: strings }) => {
  it.each([amount, undefined])('updates visible subtitles and retains visual selection after switching with amount %s', (prefilledAmount) => {
    render(
      <TranslationsProvider value={strings} locale={locale}>
        <AddSheet open onClose={vi.fn()} prefilledAmount={prefilledAmount} />
      </TranslationsProvider>,
    )
    const sts = strings.splitTypeSelector
    fireEvent.click(splitRadio(strings.splitType.allMine, strings))
    const before = splitRadio(strings.splitType.allMine, strings)
    expect(before).toHaveAccessibleName(`${strings.splitType.allMine} ${sts.allMineSelfPaid}`)
    expect(within(before).getByText(sts.allMineSelfPaid)).toBeVisible()
    expect(before.lastElementChild).toHaveStyle({ boxShadow: 'inset 0 0 0 3px var(--surface)' })
    fireEvent.click(payerRadio('T', strings))
    const subtitle = prefilledAmount
      ? sts.allTheirsPartnerPaid.replace('{amount}', formatLedgerAmount(prefilledAmount, 'twd'))
      : sts.allTheirsPartnerNoAmount
    const radio = splitRadio(strings.splitType.allMine, strings)
    expect(radio).toBeChecked()
    expect(radio).toHaveAccessibleName(`${strings.splitType.allMine} ${subtitle}`)
    expect(within(radio).getByText(subtitle)).toBeVisible()
    const other = splitRadio(strings.splitType.allPartners, strings)
    expect(within(other).getByText(sts.allMinePartnerPaid)).toBeVisible()
    expect(radio.lastElementChild).toHaveStyle({ boxShadow: 'inset 0 0 0 3px var(--surface)' })
    expect(other.lastElementChild).toHaveStyle({ boxShadow: 'none' })
    expect(radio.querySelector('[style*="width:"]')).toHaveStyle({ width: '100%' })
    expect(other.querySelector('[style*="width:"]')).toHaveStyle({ width: '0%' })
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
