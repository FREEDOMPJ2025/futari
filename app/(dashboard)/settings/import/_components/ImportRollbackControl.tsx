'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { getImportRollbackSummary, rollbackImportBatch, type ImportRollbackSummary } from '@/actions/import'
import { isActionError, toActionFailure, unwrapAction } from '@/lib/action-errors'
import { useLocale, useTranslations } from '@/lib/i18n/client'
import { pickPlural } from '@/lib/i18n/plural'
import { reportClientError } from '@/lib/observability/reportClientError'

export function formatImportDateTime(value: Date | number, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(value)
}

export type RollbackRefusalCode =
  | 'import_already_rolled_back'
  | 'import_rollback_chapter_closed'
  | 'import_rollback_expired'

interface Props {
  batchId: string
  onRollbackDone: () => void
  onRollbackRefused?: (code: RollbackRefusalCode) => void
  disabled: boolean
  className: string
}

export function ImportRollbackControl({ batchId, onRollbackDone, onRollbackRefused, disabled, className }: Props) {
  const router = useRouter()
  const locale = useLocale()
  const { common, errors, settings } = useTranslations()
  const { result, rollbackSummary: t } = settings.import
  const [summary, setSummary] = useState<ImportRollbackSummary | null>(null)
  const [refusal, setRefusal] = useState<RollbackRefusalCode | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (summary) headingRef.current?.focus()
    if (!summary && restoreFocus.current) {
      triggerRef.current?.focus()
      restoreFocus.current = false
    }
  }, [summary])

  function runRollbackStep(step: () => Promise<void>) {
    setError(null)
    startTransition(async () => {
      try {
        await step()
      } catch (failure) {
        const actionFailure = toActionFailure(failure)
        if (!actionFailure) reportClientError(failure, { area: 'import', op: 'rollback' })
        if (actionFailure && isActionError(failure, 'import_rollback_expired', 'import_rollback_chapter_closed', 'import_already_rolled_back')) {
          const code = actionFailure.code as RollbackRefusalCode
          setSummary(null)
          setRefusal(code)
          onRollbackRefused?.(code)
          router.refresh()
          return
        }
        setError(settings.import.errors.rollbackFailed)
      }
    })
  }

  const alert = error && <p role="alert" className="mt-2 text-sm text-ink-2">{error}</p>

  if (refusal) {
    return <p role="alert" className="mt-2 text-sm text-ink-2">{errors.actions[refusal]}</p>
  }

  if (!summary) {
    return (
      <>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => runRollbackStep(async () => {
            setSummary(unwrapAction(await getImportRollbackSummary(batchId)))
          })}
          disabled={disabled || pending}
          className={className}
        >
          {result.rollbackCta}
        </button>
        {alert}
      </>
    )
  }

  const { start, end, remaining, importedCount } = summary
  const dateLine = start && end
    ? (start === end ? t.dateSingle : t.dateRange).replace('{start}', start).replace('{end}', end)
    : null
  return (
    <div className="mt-3 space-y-2 text-sm text-ink-2 wrap-anywhere">
      <h3 ref={headingRef} tabIndex={-1} className="font-medium text-ink">{t.title}</h3>
      <p>{t.fileName.replace('{fileName}', () => summary.fileName)}</p>
      <p>{t.importedAt.replace('{importedAt}', formatImportDateTime(new Date(summary.createdAt), locale))}</p>
      <p>{pickPlural(locale, importedCount, t.importedCount).replace('{count}', String(importedCount))}</p>
      {dateLine && <p>{dateLine}</p>}
      <p>{t.deadline.replace('{deadline}', formatImportDateTime(summary.deadline, locale))}</p>
      <p>{pickPlural(locale, remaining, t.impact).replace('{remaining}', String(remaining))}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            restoreFocus.current = true
            setSummary(null)
            setError(null)
          }}
          disabled={disabled || pending}
          className="flex-1 min-h-11 rounded-xl border border-hairline bg-surface px-2 cursor-pointer disabled:opacity-50"
        >
          {common.cancel}
        </button>
        <button
          type="button"
          onClick={() => runRollbackStep(async () => {
            unwrapAction(await rollbackImportBatch(batchId))
            onRollbackDone()
          })}
          disabled={disabled || pending}
          className="flex-1 min-h-11 rounded-xl border border-[var(--destructive)] bg-surface px-2 text-[var(--debit-text)] cursor-pointer disabled:opacity-50"
        >
          {pending ? result.rollbacking : result.rollbackCta}
        </button>
      </div>
      {alert}
    </div>
  )
}
