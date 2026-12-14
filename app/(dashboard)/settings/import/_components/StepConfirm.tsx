'use client'

import { useLocale, useTranslations } from '@/lib/i18n/client'
import { pickPlural } from '@/lib/i18n/plural'
import { getCategory } from '@/lib/categories'
import { getIncomeCategory } from '@/lib/incomeCategories'
import type { ImportRow } from '@/lib/csvImport'
import { localYmd } from '@/lib/local-date'
import { SectionCard } from './SectionCard'
import { WizardNavButtons } from './WizardNavButtons'

interface Props {
  rows: ImportRow[]
  invalidCount: number
  onBack: () => void
  onConfirm: () => void
  submitting: boolean
  hasPartner: boolean
}

const PREVIEW_LIMIT = 20

export function StepConfirm({ rows, invalidCount, onBack, onConfirm, submitting, hasPartner }: Props) {
  const t = useTranslations()
  const locale = useLocale()
  const tImport = t.settings.import.step4

  const preview = rows.slice(0, PREVIEW_LIMIT)
  const remaining = Math.max(0, rows.length - preview.length)

  return (
    <div className="space-y-4">
      <SectionCard title={tImport.title} subtitle={tImport.subtitle}>
        <div className="text-xs mb-3" style={{ color: 'var(--ink-2)' }}>
          {pickPlural(locale, rows.length, tImport.summary)
            .replace('{count}', String(rows.length))
            .replace('{invalid}', pickPlural(locale, invalidCount, tImport.summaryInvalid).replace('{n}', String(invalidCount)))}
        </div>

        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-xs" style={{ color: 'var(--ink)' }}>
            <thead>
              <tr style={{ color: 'var(--ink-3)' }}>
                <th className="text-left font-normal py-1 px-2 whitespace-nowrap">{tImport.tableHeader.date}</th>
                <th className="text-left font-normal py-1 px-2">{tImport.tableHeader.description}</th>
                <th className="text-left font-normal py-1 px-2 whitespace-nowrap">{tImport.tableHeader.category}</th>
                <th className="text-right font-normal py-1 px-2 whitespace-nowrap">{tImport.tableHeader.amount}</th>
                <th className="text-right font-normal py-1 px-2 whitespace-nowrap">{tImport.tableHeader.type}</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((row, i) => {
                const cat = row.type === 'expense' ? getCategory(row.category) : getIncomeCategory(row.category)
                // Display only — `row.category` (what gets written) stays the id.
                const catLabel =
                  row.type === 'expense'
                    ? (t.category[getCategory(row.category).id] ?? cat.label)
                    : (t.incomeCategory[getIncomeCategory(row.category).id] ?? cat.label)
                return (
                  <tr
                    key={i}
                    style={{ borderTop: '1px solid var(--hairline)' }}
                  >
                    <td className="py-2 px-2 whitespace-nowrap" style={{ color: 'var(--ink-2)' }}>
                      {localYmd(row.date)}
                    </td>
                    <td className="py-2 px-2 max-w-[140px] truncate">{row.description || '—'}</td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <span
                        className="px-2 py-0.5 rounded-md text-xs"
                        style={{ background: cat.tint, color: cat.ink }}
                      >
                        {catLabel}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right whitespace-nowrap">
                      {row.amount.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right whitespace-nowrap" style={{ color: 'var(--ink-3)' }}>
                      {row.type === 'expense' ? tImport.typeExpense : tImport.typeIncome}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {remaining > 0 && (
          <div className="text-xs mt-3 text-center" style={{ color: 'var(--ink-3)' }}>
            {pickPlural(locale, remaining, tImport.moreRows).replace('{count}', String(remaining))}
          </div>
        )}
      </SectionCard>

      <div className="space-y-1 text-xs text-ink-2">
        <p>{tImport.writeNotice}</p>
        <p>{tImport.rollbackNote}</p>
        {!hasPartner && <p>{tImport.soloNote}</p>}
      </div>

      <WizardNavButtons
        onBack={onBack}
        backLabel={t.common.navigation.back}
        onNext={onConfirm}
        nextLabel={
          submitting
            ? tImport.confirming
            : pickPlural(locale, rows.length, tImport.confirmCta).replace('{count}', String(rows.length))
        }
        loading={submitting}
        disabled={rows.length === 0}
      />
    </div>
  )
}
