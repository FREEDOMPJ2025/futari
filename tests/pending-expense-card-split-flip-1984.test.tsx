import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PendingExpenseCard } from '@/app/(dashboard)/dashboard/_components/PendingExpenseCard'
import { TranslationsProvider } from '@/lib/i18n/client'
import { en } from '@/lib/i18n/locales/en'
import { ja } from '@/lib/i18n/locales/ja'
import { zhCN } from '@/lib/i18n/locales/zh-CN'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import type { PendingExpenseView } from '@/lib/recurringMemberLink'

const viewer = { id: 'u-1' }
const partner = { id: 'u-2', displayName: 'Dana' }

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))
vi.mock('@/app/(dashboard)/_components/MemberContext', () => ({
  useMember: () => ({ viewer, partner, isSolo: false }),
  useBaseCurrency: () => 'twd',
}))
vi.mock('@/actions/recurringExpense', () => ({
  confirmPending: vi.fn(),
  skipPending: vi.fn(),
}))

describe.each([
  { locale: 'zh-TW', t: zhTW },
  { locale: 'zh-CN', t: zhCN },
  { locale: 'en', t: en },
  { locale: 'ja', t: ja },
])('PendingExpenseCard ($locale)', ({ locale, t }) => {
  it.each([
    { payer: 'viewer', split: 'all_mine', label: 'allMine' },
    { payer: 'viewer', split: 'all_theirs', label: 'allPartners' },
    { payer: 'partner', split: 'all_mine', label: 'allPartners' },
    { payer: 'partner', split: 'all_theirs', label: 'allMine' },
    { payer: 'viewer', split: 'weighted', label: 'weighted' },
    { payer: 'partner', split: 'weighted', label: 'weighted' },
    { payer: 'viewer', split: 'half', label: 'even' },
    { payer: 'partner', split: 'half', label: 'even' },
  ] as const)('shows $label for $split paid by $payer', ({ payer, split, label }) => {
    const pending: PendingExpenseView = {
      id: 'pe',
      ruleId: 're',
      category: 'other',
      assetId: null,
      proposedAmount: 1000,
      proposedDate: '2026-10-05',
      proposedDescription: 'Gym',
      proposedPaidBy: payer === 'viewer' ? viewer.id : partner.id,
      proposedPaidByIsFormer: false,
      proposedSplitType: split,
      proposedSplitRatioA: split === 'weighted' ? 60 : null,
      formerLabel: false,
    }
    render(
      <TranslationsProvider value={t} locale={locale}>
        <PendingExpenseCard pending={pending} />
      </TranslationsProvider>,
    )
    expect(screen.getByText(t.recurringExpense.pending.payerLine
      .replace('{payer}', payer === 'viewer' ? t.common.you : partner.displayName)
      .replace('{splitType}', t.splitType[label]))).toBeVisible()
  })
})
