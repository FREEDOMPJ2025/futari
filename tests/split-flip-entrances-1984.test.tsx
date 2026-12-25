import { describe, expect, it, vi } from 'vitest'
import { partner, viewer } from './_mocks/splitFlipForms'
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

const amount = 1000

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
