'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from '@/lib/i18n/client'
import { useWizardSteps } from '@/lib/hooks/useWizardSteps'
import { SubpageHeader } from '@/app/(dashboard)/_components/SubpageHeader'
import { processFile, type DetectedSource, type ImportRow, type ProcessResult } from '@/lib/csvImport'
import {
  importCsvBatch,
  type ImportBatchInput,
  type ImportBatchSummary,
  type ImportPayerMember,
  type ImportSource,
} from '@/actions/import'
import { StepSource } from './StepSource'
import { StepMapping } from './StepMapping'
import { StepRules } from './StepRules'
import { StepConfirm } from './StepConfirm'
import type { RollbackRefusalCode } from './ImportRollbackControl'
import { ImportResult } from './ImportResult'
import { ImportHistory } from './ImportHistory'
import { toActionFailure, unwrapAction } from '@/lib/action-errors'
import { reportClientError } from '@/lib/observability/reportClientError'
import { localYmd } from '@/lib/local-date'

interface Member {
  id: string
  displayName: string
}

interface Props {
  viewer: Member
  partner: Member | null
  hasPartner: boolean
  viewerIsMemberA: boolean
  history: ImportBatchSummary[]
}

const WIZARD_STEPS = ['source', 'mapping', 'rules', 'confirm'] as const
type WizardStep = (typeof WIZARD_STEPS)[number]

export interface ParsedFileState {
  file: File
  source: DetectedSource
  result: ProcessResult
}

export interface RuleState {
  payer: ImportPayerMember
  splitType: 'all_mine' | 'all_theirs' | 'half'
}

export interface ResultState {
  batchId: string
  importedCount: number
  errorCount: number
  rollbackDeadline: number
}

export interface RollbackRefusal {
  code: RollbackRefusalCode
  fromHistory: boolean
}

export function ImportContent({ viewer, partner, hasPartner, viewerIsMemberA, history }: Props) {
  const t = useTranslations()
  const router = useRouter()

  const wizard = useWizardSteps<WizardStep>(WIZARD_STEPS)
  const [parsed, setParsed] = useState<ParsedFileState | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>({})
  const [rules, setRules] = useState<RuleState>({
    payer: viewerIsMemberA ? 'a' : 'b',
    splitType: hasPartner ? 'half' : 'all_mine',
  })
  const [submitting, startSubmit] = useTransition()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [result, setResult] = useState<ResultState | null>(null)
  const [rolledBack, setRolledBack] = useState<Record<string, Date>>({})
  const [rollbackRefusals, setRollbackRefusals] = useState<Record<string, RollbackRefusal>>({})
  const [rollbackDone, setRollbackDone] = useState(false)

  // #1182 — moving between steps swaps the whole step body, so the button the
  // user just pressed unmounts and focus falls to <body>: a screen reader hears
  // nothing and the next Tab restarts from the page header. Move focus to the
  // new step's <h2> (SectionCard) instead. Skipped on first render so landing
  // on the page doesn't steal focus.
  const stepRootRef = useRef<HTMLDivElement>(null)
  const lastStepRef = useRef(wizard.currentStep)
  useEffect(() => {
    if (lastStepRef.current === wizard.currentStep) return
    lastStepRef.current = wizard.currentStep
    stepRootRef.current?.querySelector<HTMLElement>('h2')?.focus()
  }, [wizard.currentStep])

  async function handleFile(file: File, requestedSource: ImportSource) {
    setParseError(null)
    try {
      // For the four known sources the wizard forces detection up front. The
      // 'generic' source still needs a HeaderMap; until the generic-mapping
      // sub-flow lands the wizard simply hides that source choice — see the
      // empty `headerMap` branch in lib/csvImport which would throw.
      //
      // The placeholder map below is title-cased and matched case-sensitively,
      // so it fits almost nothing on its own. `processFile` re-sniffs a
      // 'generic' file for the screenshot→ChatGPT→CSV signature before falling
      // back to it (#1094) — that is the path the /migrate pages send people
      // down, and it is why `futari_generic` needs no button of its own.
      const result =
        requestedSource === 'generic'
          ? await processFile(file, { source: 'generic', headerMap: { date: 'Date', amount: 'Amount' } })
          : await processFile(file, { source: requestedSource })

      // Before the empty case: a file missing a required column also has no
      // valid rows, but only this message says which column to look for.
      if (result.missingColumns && result.missingColumns.length > 0) {
        setParseError(
          t.settings.import.errors.missingColumns.replace('{columns}', result.missingColumns.join(', ')),
        )
        return
      }

      if (result.rows.length === 0) {
        setParseError(t.settings.import.errors.noValidRows)
        return
      }

      setParsed({ file, source: result.source, result })

      // Seed category map with auto-suggestions — every source row already
      // has a Futari category id post-mapping; the user can override here.
      const seedMap: Record<string, string> = {}
      for (const row of result.rows) {
        if (!(row.category in seedMap)) {
          seedMap[row.category] = row.category
        }
      }
      setCategoryMap(seedMap)

      wizard.goTo('mapping')
    } catch (err) {
      console.error('CSV parse error', err)
      // A malformed file yields rows/errors, not a throw (noValidRows above), so
      // reaching here is unexpected. Never attach the file or its contents.
      reportClientError(err, { area: 'import', op: 'parse' })
      setParseError(t.settings.import.errors.parseFailed)
    }
  }

  function applyCategoryMap(row: ImportRow): ImportRow {
    const next = categoryMap[row.category]
    if (next && next !== row.category) {
      return { ...row, category: next }
    }
    return row
  }

  function buildBatchInput(): ImportBatchInput | null {
    if (!parsed) return null
    const remappedRows = parsed.result.rows.map(applyCategoryMap)
    return {
      // No cast: `ImportSource` is the detector's own source list, so whatever
      // `processFile` detected (incl. ofx / qif) is what the action accepts.
      source: parsed.source,
      fileName: parsed.file.name,
      totalRows: parsed.result.stats.total,
      rows: remappedRows.map((r) => ({
        type: r.type,
        amount: r.amount,
        date: localYmd(r.date), // local calendar day; toISOString() is the UTC day (#1793)
        category: r.category,
        description: r.description,
        paidBy: rules.payer,
        splitType: hasPartner ? rules.splitType : 'all_mine',
        originalCurrency: r.originalCurrency ?? null,
        originalAmount: r.originalAmount ?? null,
      })),
      errors: parsed.result.errors.map((e) => ({
        rowNumber: e.rowIndex + 1,
        rawRow: {},
        errorType: 'parse_error' as const,
        errorDetail: e.errors.join('; '),
      })),
    }
  }

  function handleSubmit() {
    setSubmitError(null)
    setRollbackDone(false)
    const input = buildBatchInput()
    if (!input) return

    startSubmit(async () => {
      try {
        const res = unwrapAction(await importCsvBatch(input))
        setResult({
          batchId: res.batchId,
          importedCount: res.importedCount,
          errorCount: res.errorCount,
          rollbackDeadline: res.rollbackDeadline,
        })
        // Refresh the page so the history list re-renders with the new batch.
        router.refresh()
      } catch (err) {
        console.error('import submit failed', err)
        // Expected action failures ({ ok:false, code }) are not Sentry material.
        if (!toActionFailure(err)) reportClientError(err, { area: 'import', op: 'submit' })
        setSubmitError(t.settings.import.errors.submitFailed)
      }
    })
  }

  function handleRollbackDone(batchId: string) {
    setRolledBack((previous) => ({ ...previous, [batchId]: new Date() }))
    setRollbackDone(true)
    if (result?.batchId === batchId) {
      setResult(null)
      wizard.reset()
      setParsed(null)
      setCategoryMap({})
    }
    router.refresh()
  }

  function handleRollbackRefused(batchId: string, code: RollbackRefusalCode, fromHistory: boolean) {
    if (code === 'import_already_rolled_back') {
      setRolledBack((previous) => ({ ...previous, [batchId]: new Date() }))
    }
    setRollbackRefusals((previous) => ({ ...previous, [batchId]: { code, fromHistory } }))
  }

  function reset() {
    wizard.reset()
    setParsed(null)
    setCategoryMap({})
    setResult(null)
    setSubmitError(null)
    setParseError(null)
    setRollbackDone(false)
  }

  return (
    <>
      <SubpageHeader
        title={t.settings.import.pageTitle}
        backLabel={t.settings.import.back}
        onBack={() => router.push('/settings')}
      />

      <div className="px-5 pt-6 pb-2">
        <h1
          className="text-page leading-tight"
          style={{ color: 'var(--ink)', fontWeight: 500 }}
        >
          {t.settings.import.pageTitle}
        </h1>
        <p className="text-sm mt-3" style={{ color: 'var(--ink-2)' }}>
          {t.settings.import.pageSubtitle}
        </p>
      </div>

      <a href="#import-history" className="mx-5 inline-flex min-h-11 items-center text-sm text-ink-2 underline">
        {t.settings.import.historyLink}
      </a>

      {rollbackDone && !submitError && (
        <p role="status" className="px-5 text-sm text-ink-2">{t.settings.import.rollbackSummary.done}</p>
      )}

      {submitError && (
        <div className="px-4 pt-4">
          <div
            role="alert"
            className="text-xs px-4 py-3 rounded-xl"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--hairline)',
              color: 'var(--debit-text)',
            }}
          >
            {submitError}
          </div>
        </div>
      )}

      {result ? (
        <ImportResult
          result={result}
          onRollbackDone={() => handleRollbackDone(result.batchId)}
          onRollbackRefused={(code) => handleRollbackRefused(result.batchId, code, false)}
          rollbackRefusal={rollbackRefusals[result.batchId]?.code}
          onDone={() => router.push('/settings')}
          onAnother={reset}
          disabled={submitting}
        />
      ) : (
        <div ref={stepRootRef} className="px-4 pt-4 pb-6">
          <StepIndicator current={wizard.progress} total={wizard.totalSteps} />

          {wizard.currentStep === 'source' && (
            <StepSource
              onFile={handleFile}
              parseError={parseError}
              parsed={parsed}
              onNext={wizard.goNext}
              onReset={reset}
            />
          )}

          {wizard.currentStep === 'mapping' && parsed && (
            <StepMapping
              rows={parsed.result.rows}
              categoryMap={categoryMap}
              onChange={setCategoryMap}
              onBack={wizard.goBack}
              onNext={wizard.goNext}
            />
          )}

          {wizard.currentStep === 'rules' && parsed && (
            <StepRules
              viewer={viewer}
              partner={partner}
              viewerIsMemberA={viewerIsMemberA}
              rules={rules}
              onChange={setRules}
              onBack={wizard.goBack}
              onNext={wizard.goNext}
            />
          )}

          {wizard.currentStep === 'confirm' && parsed && (
            <StepConfirm
              rows={parsed.result.rows.map(applyCategoryMap)}
              invalidCount={parsed.result.errors.length}
              onBack={wizard.goBack}
              onConfirm={handleSubmit}
              submitting={submitting}
              hasPartner={hasPartner}
            />
          )}
        </div>
      )}

      <section id="import-history" aria-labelledby="import-history-heading" className="px-4 pb-12">
        <ImportHistory
          history={history.map((batch) => rolledBack[batch.id]
            ? { ...batch, status: 'rolled_back', rolledBackAt: rolledBack[batch.id], rollbackable: false }
            : rollbackRefusals[batch.id] ? { ...batch, rollbackable: false } : batch)}
          rollbackRefusals={rollbackRefusals}
          onRollbackDone={handleRollbackDone}
          onRollbackRefused={(batchId, code) => handleRollbackRefused(batchId, code, true)}
          disabled={submitting}
        />
      </section>
    </>
  )
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  const t = useTranslations()
  return (
    <div className="text-xs mb-4 px-1" style={{ color: 'var(--ink-3)' }}>
      {t.settings.import.stepLabel
        .replace('{current}', String(current))
        .replace('{total}', String(total))}
    </div>
  )
}
