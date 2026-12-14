'use client'

import { useEffect, useId, useRef } from 'react'
import { useLocale, useTranslations } from '@/lib/i18n/client'
import { pickPlural } from '@/lib/i18n/plural'
import type { ResultState } from './ImportContent'
import { formatImportDateTime, ImportRollbackControl, type RollbackRefusalCode } from './ImportRollbackControl'
import { SectionCard } from './SectionCard'
import { WizardNavButtons } from './WizardNavButtons'

interface Props {
  result: ResultState
  onRollbackDone: () => void
  onRollbackRefused: (code: RollbackRefusalCode) => void
  rollbackRefusal?: RollbackRefusalCode
  onDone: () => void
  onAnother: () => void
  disabled: boolean
}

export function ImportResult({ result, onRollbackDone, onRollbackRefused, rollbackRefusal, onDone, onAnother, disabled }: Props) {
  const t = useTranslations()
  const locale = useLocale()
  const tImport = t.settings.import.result
  const headingRef = useRef<HTMLHeadingElement>(null)
  const bodyId = useId()

  // #1182 — this screen replaces the confirm step the moment the write lands,
  // unmounting the button that had focus. Move focus onto the outcome so it is
  // both announced and the starting point for the next Tab. The heading is
  // described by the count + rollback window, so focus reads the whole result
  // once. (Focus rather than a mounted role="status": a live region inserted
  // together with its content is not reliably announced, and both at once
  // would read it twice.)
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className="px-4 pt-4 pb-6 space-y-4">
      <SectionCard className="py-6 text-center">
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-describedby={bodyId}
          className="text-xl font-medium mb-2 focus:outline-none"
          style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink)' }}
        >
          {tImport.successHeading}
        </h2>
        <div id={bodyId}>
          <div className="text-sm" style={{ color: 'var(--ink-2)' }}>
            {pickPlural(locale, result.importedCount, tImport.successBody).replace('{count}', String(result.importedCount))}
          </div>
          <p className="text-xs mt-3 text-ink-3">
            {rollbackRefusal
              ? (rollbackRefusal === 'import_already_rolled_back'
                ? t.settings.import.history.rolledBack
                : t.settings.import.history.expiredTag)
              : tImport.rollbackHint.replace('{deadline}', formatImportDateTime(result.rollbackDeadline, locale))}
          </p>
          <p className="text-xs mt-1 text-ink-3">{tImport.returnHint}</p>
        </div>
      </SectionCard>

      {rollbackRefusal ? (
        <p role="alert" className="mt-2 text-sm text-ink-2">{t.errors.actions[rollbackRefusal]}</p>
      ) : (
        <ImportRollbackControl
          batchId={result.batchId}
          onRollbackDone={onRollbackDone}
          onRollbackRefused={onRollbackRefused}
          disabled={disabled}
          className="w-full min-h-11 rounded-xl border border-hairline bg-surface text-sm text-ink-2 cursor-pointer disabled:opacity-50"
        />
      )}

      <WizardNavButtons
        onBack={onAnother}
        backLabel={t.settings.import.step1.retryCta}
        onNext={onDone}
        nextLabel={tImport.doneCta}
      />
    </div>
  )
}
