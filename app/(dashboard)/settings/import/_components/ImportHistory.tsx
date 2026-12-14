'use client'

import { useTranslations } from '@/lib/i18n/client'
import type { ImportBatchSummary } from '@/actions/import'
import type { RollbackRefusal } from './ImportContent'
import { ImportRollbackControl, type RollbackRefusalCode } from './ImportRollbackControl'
import { sourceLabel } from './StepSource'

interface Props {
  history: ImportBatchSummary[]
  onRollbackDone: (batchId: string) => void
  onRollbackRefused?: (batchId: string, code: RollbackRefusalCode) => void
  rollbackRefusals?: Record<string, RollbackRefusal>
  disabled: boolean
}

export function ImportHistory({ history, onRollbackDone, onRollbackRefused, rollbackRefusals = {}, disabled }: Props) {
  const t = useTranslations()
  const tImport = t.settings.import.history

  const missingBatchAlerts = Object.entries(rollbackRefusals)
    .filter(([id, refusal]) => refusal.fromHistory && !history.some((batch) => batch.id === id))
    .map(([id, refusal]) => (
      <p key={id} role="alert" className="mt-2 text-sm text-ink-2">{t.errors.actions[refusal.code]}</p>
    ))

  if (history.length === 0) {
    return (
      <div className="mt-2">
        <h2 id="import-history-heading" className="text-xs font-medium px-1 mb-2 text-ink-3">
          {tImport.title}
        </h2>
        <div
          className="rounded-2xl px-5 py-6 text-center text-xs"
          style={{ background: 'var(--surface)', border: '1px solid var(--hairline)', color: 'var(--ink-3)' }}
        >
          {tImport.empty}
        </div>
        {missingBatchAlerts}
      </div>
    )
  }

  return (
    <div className="mt-2">
      <h2 id="import-history-heading" className="text-xs font-medium px-1 mb-2 text-ink-3">
        {tImport.title}
      </h2>
      <div className="space-y-2">
        {history.map((batch) => {
          const refusal = rollbackRefusals[batch.id]
          const isRolledBack = batch.status === 'rolled_back' || batch.rolledBackAt !== null
          return (
            <div
              key={batch.id}
              className="rounded-2xl px-5 py-4"
              style={{ background: 'var(--surface)', border: '1px solid var(--hairline)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>
                    {batch.fileName}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-3)' }}>
                    {sourceLabel(batch.source, t.settings.import.step1.sources)} · {formatDate(batch.createdAt)} · {batch.importedCount}
                  </div>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-md whitespace-nowrap"
                  style={{
                    background: isRolledBack ? 'var(--surface-alt)' : 'var(--surface-alt)',
                    color: isRolledBack ? 'var(--ink-3)' : 'var(--ink-2)',
                  }}
                >
                  {isRolledBack ? tImport.rolledBack : tImport.completed}
                </span>
              </div>

              {!isRolledBack && (
                <div className="text-xs mt-2" style={{ color: 'var(--ink-3)' }}>
                  {batch.rollbackable ? tImport.rollbackableTag : tImport.expiredTag}
                </div>
              )}

              {refusal?.fromHistory && (
                <p role="alert" className="mt-2 text-sm text-ink-2">{t.errors.actions[refusal.code]}</p>
              )}
              {!isRolledBack && batch.rollbackable && (
                <ImportRollbackControl
                  batchId={batch.id}
                  onRollbackDone={() => onRollbackDone(batch.id)}
                  onRollbackRefused={onRollbackRefused && ((code) => onRollbackRefused(batch.id, code))}
                  disabled={disabled}
                  className="mt-1 min-h-11 inline-flex items-center text-xs text-ink-2 underline cursor-pointer disabled:opacity-50"
                />
              )}
            </div>
          )
        })}
      </div>
      {missingBatchAlerts}
    </div>
  )
}

function formatDate(d: Date | string): string {
  const date = d instanceof Date ? d : new Date(d)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}
