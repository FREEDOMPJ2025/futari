import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { SplitGlyph } from '@/app/(dashboard)/dashboard/_components/SplitGlyph'
import { SplitTypeSelector } from '@/app/(dashboard)/dashboard/_components/SplitTypeSelector'
import { transactionDelta, type SplitType } from '@/lib/balance'
import { formatLedgerAmount } from '@/lib/currency'
import { TranslationsProvider } from '@/lib/i18n/client'
import { en } from '@/lib/i18n/locales/en'
import { ja } from '@/lib/i18n/locales/ja'
import { zhCN } from '@/lib/i18n/locales/zh-CN'
import { zhTW } from '@/lib/i18n/locales/zh-TW'

vi.mock('@/app/(dashboard)/_components/MemberContext', () => ({
  useBaseCurrency: () => 'twd',
}))

const locales = [
  { locale: 'zh-TW', t: zhTW },
  { locale: 'zh-CN', t: zhCN },
  { locale: 'en', t: en },
  { locale: 'ja', t: ja },
]
const amount = 1000
const formattedAmount = formatLedgerAmount(amount, 'twd')

describe.each(locales)('SplitTypeSelector ($locale)', ({ locale, t }) => {
  it.each([
    { payerWho: 'M', payerIs: 'a', mine: 'all_mine', partners: 'all_theirs', mineDelta: 0, partnersDelta: 1000 },
    { payerWho: 'T', payerIs: 'b', mine: 'all_theirs', partners: 'all_mine', mineDelta: -1000, partnersDelta: 0 },
  ] as const)('shows viewer-relative cards and settles their stored values for payer $payerWho', ({
    payerWho, payerIs, mine, partners, mineDelta, partnersDelta,
  }) => {
    const onChange = vi.fn<(split: SplitType) => void>()
    const selector = (value: SplitType) => (
      <TranslationsProvider value={t} locale={locale}>
        <SplitTypeSelector
          value={value}
          onChange={onChange}
          amount={amount}
          payerWho={payerWho}
          splitRatioA={50}
          onSplitRatioAChange={vi.fn()}
          defaultViewerShare={50}
        />
      </TranslationsProvider>
    )
    const { rerender } = render(selector(mine))
    const sts = t.splitTypeSelector
    const mineSub = payerWho === 'M'
      ? sts.allMineSelfPaid
      : sts.allTheirsPartnerPaid.replace('{amount}', formattedAmount)
    const partnersSub = payerWho === 'M'
      ? sts.allTheirsYouPaid.replace('{amount}', formattedAmount)
      : sts.allMinePartnerPaid
    const group = within(screen.getByRole('radiogroup', { name: sts.groupAriaLabel }))
    const mineRadio = group.getByRole('radio', { name: `${t.splitType.allMine} ${mineSub}` })
    const partnersRadio = group.getByRole('radio', { name: `${t.splitType.allPartners} ${partnersSub}` })
    const radios = group.getAllByRole('radio')
    expect(radios).toHaveLength(3)
    expect(radios.slice(1)).toEqual([mineRadio, partnersRadio])
    expect(within(mineRadio).getByText(t.splitType.allMine)).toBeVisible()
    expect(within(partnersRadio).getByText(t.splitType.allPartners)).toBeVisible()
    expect(mineRadio.querySelector('[style*="width:"]')).toHaveStyle({ width: '100%' })
    expect(partnersRadio.querySelector('[style*="width:"]')).toHaveStyle({ width: '0%' })
    expect(mineRadio).toBeChecked()
    expect(partnersRadio).not.toBeChecked()

    fireEvent.click(mineRadio)
    expect(onChange).toHaveBeenNthCalledWith(1, mine)
    expect(transactionDelta({ amount, payerIs, splitType: onChange.mock.calls[0][0] })).toBe(mineDelta)

    rerender(selector(partners))
    expect(mineRadio).not.toBeChecked()
    expect(partnersRadio).toBeChecked()

    fireEvent.click(partnersRadio)
    expect(onChange).toHaveBeenNthCalledWith(2, partners)
    expect(transactionDelta({ amount, payerIs, splitType: onChange.mock.calls[1][0] })).toBe(partnersDelta)
  })
})

describe('SplitGlyph', () => {
  it.each([
    { kind: 'all_mine', payerWho: 'M', width: '100%' },
    { kind: 'all_theirs', payerWho: 'M', width: '0%' },
    { kind: 'all_mine', payerWho: 'T', width: '0%' },
    { kind: 'all_theirs', payerWho: 'T', width: '100%' },
    { kind: 'all_mine', payerWho: 'omitted', width: '100%' },
    { kind: 'all_theirs', payerWho: 'omitted', width: '0%' },
  ] as const)('fills $width of the viewer bar for $kind with payer $payerWho', ({ kind, payerWho, width }) => {
    const payer = payerWho === 'omitted' ? {} : { payerWho }
    const { container } = render(<SplitGlyph kind={kind} active {...payer} />)
    expect(container.querySelector('[style*="width:"]')).toHaveStyle({ width })
  })
})
