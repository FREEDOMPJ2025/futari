'use server'

import { and, desc, eq, isNull, lte, or, sql } from 'drizzle-orm'
import { db } from '@/lib/db/client'
import {
  cashTransactions,
  groupEpochs,
  importBatches,
  importErrors,
  incomeTransactions,
} from '@/lib/db/schema'
import { recalcGroupBalance } from '@/lib/db/queries/balance'
import { openChapterCreatedClause } from '@/lib/db/queries/_predicates'
import { getViewerWriteContext } from '@/lib/actionContext'
import { revalidateAfterImportMutation } from '@/lib/revalidate'
import { isWritableExpenseCategory } from '@/lib/categories'
import { isValidIncomeCategoryId } from '@/lib/incomeCategories'
import { MAX_AMOUNT, parseDateString } from '@/lib/validators'
import { ymdToUTCNoon } from '@/lib/local-date'
import { DETECTED_SOURCES, type DetectedSource } from '@/lib/csvImport/detector'
import { captureServer } from '@/lib/analytics/server'
import { action, actionError } from '@/lib/action-errors'

/**
 * #607 — Server-side CSV import.
 *
 * The client runs `lib/csvImport/processFile` against the uploaded file,
 * collects user-supplied payer / split / category overrides via the wizard,
 * and posts the validated row list here. This action re-validates every
 * field (amount, type, splitType, payer-in-group) so a stale or malicious
 * client cannot bypass schema invariants, then writes the batch atomically:
 *
 *   1. ImportBatches row (pending → completed in the same tx)
 *   2. CashTransactions / IncomeTransactions, tagged with import_batch_id
 *   3. ImportErrors for rows that failed parse / validation on the client
 *   4. recalcGroupBalance — balance cache is correct before the tx commits
 *
 * Rollback (`rollbackImportBatch`) is a soft delete on every tagged row plus
 * `rolled_back_at` on the batch; balance is recomputed from the active set.
 */

/**
 * The client posts back whatever label `processFile` detected, so the allowlist
 * has to be the detector's own list — a hand-maintained copy here drifts and
 * turns into a second gate behind the file picker. It did: `.ofx` / `.qif`
 * parsed fine client-side and then died on「未支援的匯入來源」at submit (#1088).
 */
const VALID_SOURCES = DETECTED_SOURCES
export type ImportSource = DetectedSource

const VALID_PAYERS = ['a', 'b'] as const
export type ImportPayerMember = (typeof VALID_PAYERS)[number]

const VALID_SPLIT_TYPES = ['all_mine', 'all_theirs', 'half', 'weighted'] as const
type ImportSplitType = (typeof VALID_SPLIT_TYPES)[number]

const VALID_ROW_TYPES = ['expense', 'income'] as const
type ImportRowType = (typeof VALID_ROW_TYPES)[number]

export interface ImportBatchInputRow {
  type: ImportRowType
  /** Base-currency integer. */
  amount: number
  /** Calendar date string 'YYYY-MM-DD'. */
  date: string
  /** Futari category id. Validator falls back to 'other' if unknown. */
  category: string
  description: string
  /** Resolves to memberA or memberB on the server. */
  paidBy: ImportPayerMember
  splitType: ImportSplitType
  splitRatioA?: number | null
  originalCurrency?: string | null
  originalAmount?: number | null
}

export interface ImportBatchErrorRow {
  rowNumber: number
  rawRow: Record<string, string>
  errorType: 'parse_error' | 'missing_field' | 'invalid_date' | 'invalid_amount' | 'duplicate'
  errorDetail?: string
}

export interface ImportBatchInput {
  source: ImportSource
  fileName: string
  /** Raw row count from the CSV (valid + invalid). */
  totalRows: number
  rows: ImportBatchInputRow[]
  errors: ImportBatchErrorRow[]
}

export interface ImportBatchResult {
  batchId: string
  rollbackDeadline: number
  importedCount: number
  errorCount: number
}

function assertSource(source: string): asserts source is ImportSource {
  if (!(VALID_SOURCES as readonly string[]).includes(source)) {
    throw actionError('import_source_unsupported', { source })
  }
}

function validateRow(row: ImportBatchInputRow, index: number): void {
  if (!(VALID_ROW_TYPES as readonly string[]).includes(row.type)) {
    throw actionError('import_row_invalid_type', { row: index + 1 })
  }
  if (
    !Number.isFinite(row.amount)
    || !Number.isInteger(row.amount)
    || row.amount <= 0
    || row.amount > MAX_AMOUNT
  ) {
    throw actionError('import_row_invalid_amount', { row: index + 1 })
  }
  if (!(VALID_SPLIT_TYPES as readonly string[]).includes(row.splitType)) {
    throw actionError('import_row_invalid_split_type', { row: index + 1 })
  }
  if (!(VALID_PAYERS as readonly string[]).includes(row.paidBy)) {
    throw actionError('import_row_invalid_payer', { row: index + 1 })
  }
  if (row.splitType === 'weighted') {
    if (
      row.splitRatioA === undefined
      || row.splitRatioA === null
      || !Number.isInteger(row.splitRatioA)
      || row.splitRatioA < 0
      || row.splitRatioA > 100
    ) {
      throw actionError('import_row_invalid_split_ratio', { row: index + 1 })
    }
  }
  // Multi-currency tuple: all-or-nothing
  const hasCurrency = !!row.originalCurrency
  const hasOrigAmount = row.originalAmount !== undefined && row.originalAmount !== null
  if (hasCurrency !== hasOrigAmount) {
    throw actionError('import_row_incomplete_fx', { row: index + 1 })
  }
  // A real calendar day, 'YYYY-MM-DD'. Anything looser (`new Date(row.date)`
  // accepts '9/15/2026' and ISO timestamps) would be read in the server's
  // zone and could move the day (#1793).
  if (!parseDateString(row.date)) {
    throw actionError('import_row_invalid_date', { row: index + 1 })
  }
}

function resolvePayerId(
  paidBy: ImportPayerMember,
  group: { memberA: string; memberB: string | null },
): string {
  if (paidBy === 'a') return group.memberA
  if (!group.memberB) {
    // Solo group: only one person. Force everything to memberA, ignoring 'b'.
    return group.memberA
  }
  return group.memberB
}

function normaliseSplitType(
  splitType: ImportSplitType,
  hasPartner: boolean,
): ImportSplitType {
  // Solo group has no one to split with — force 'all_mine'.
  if (!hasPartner) return 'all_mine'
  return splitType
}

function normaliseCategory(category: string, type: ImportRowType): string {
  const trimmed = (category ?? '').trim()
  if (!trimmed) return 'other'
  if (type === 'expense') {
    return isWritableExpenseCategory(trimmed) ? trimmed : 'other'
  }
  return isValidIncomeCategoryId(trimmed) ? trimmed : 'other'
}

export const importCsvBatch = action(async (
  input: ImportBatchInput,
): Promise<ImportBatchResult> => {
  assertSource(input.source)
  if (!input.fileName || input.fileName.length > 255) {
    throw actionError('import_filename_invalid')
  }
  if (!Number.isInteger(input.totalRows) || input.totalRows < 0) {
    throw actionError('import_total_invalid')
  }
  if (input.rows.length === 0 && input.errors.length === 0) {
    throw actionError('import_empty')
  }

  input.rows.forEach((r, i) => validateRow(r, i))

  const { user, group } = await getViewerWriteContext()
  const hasPartner = group.memberB !== null

  const result = await db.transaction(async (tx) => {
    const [batch] = await tx
      .insert(importBatches)
      .values({
        groupId: group.id,
        importedBy: user.id,
        source: input.source,
        fileName: input.fileName,
        totalRows: input.totalRows,
        importedCount: 0,
        skippedCount: 0,
        errorCount: input.errors.length,
        status: 'pending',
      })
      .returning({ id: importBatches.id, createdAt: importBatches.createdAt })

    if (!batch) throw actionError('import_batch_create_failed')

    const cashRows = input.rows.filter((r) => r.type === 'expense')
    const incomeRows = input.rows.filter((r) => r.type === 'income')

    // MVP: drop the multi-currency tuple. The DB enforces an all-or-nothing
    // CHECK on (original_currency, original_amount, rate_snapshot) — writing
    // just two of the three fails the constraint, and we don't have a real
    // rate snapshot at import time (no per-batch rate, no historical lookup).
    // For now everything is treated as already in base currency. Foreign-
    // currency CSVs (Spendee with a Currency column) get imported with their
    // raw amount; users adjust individual rows after import. A future PR can
    // add a per-batch rate step to the wizard.

    if (cashRows.length > 0) {
      await tx.insert(cashTransactions).values(
        cashRows.map((r) => ({
          groupId: group.id,
          paidBy: resolvePayerId(r.paidBy, group),
          amount: r.amount,
          splitType: normaliseSplitType(r.splitType, hasPartner),
          splitRatioA: r.splitType === 'weighted' ? (r.splitRatioA ?? null) : null,
          description: r.description || '匯入紀錄',
          category: normaliseCategory(r.category, 'expense'),
          // UTC noon, like every manual entry (validateTransactionInput), so the
          // calendar day is the same in every zone and imported rows sort with
          // manual ones (#1793).
          transactedAt: ymdToUTCNoon(r.date),
          importBatchId: batch.id,
        })),
      )
    }

    if (incomeRows.length > 0) {
      await tx.insert(incomeTransactions).values(
        incomeRows.map((r) => ({
          groupId: group.id,
          recipientId: resolvePayerId(r.paidBy, group),
          amount: r.amount,
          category: normaliseCategory(r.category, 'income'),
          source: r.description || null,
          occurredAt: r.date,
          importBatchId: batch.id,
        })),
      )
    }

    if (input.errors.length > 0) {
      await tx.insert(importErrors).values(
        input.errors.map((e) => ({
          batchId: batch.id,
          // row_number CHECK > 0 — clamp client-supplied 0-indexed values up.
          rowNumber: e.rowNumber > 0 ? e.rowNumber : 1,
          rawRow: e.rawRow,
          errorType: e.errorType,
          errorDetail: e.errorDetail ?? null,
        })),
      )
    }

    await tx
      .update(importBatches)
      .set({
        importedCount: input.rows.length,
        status: 'completed',
      })
      .where(eq(importBatches.id, batch.id))

    await recalcGroupBalance(group.id, tx)

    return { batchId: batch.id, createdAt: batch.createdAt, expenseCount: cashRows.length }
  })

  revalidateAfterImportMutation()

  // Migrate-path activation signal (#734).
  await captureServer(user.id, 'import_completed', {
    migrate_source: input.source,
    imported_rows: input.rows.length,
    error_count: input.errors.length,
    group_id: group.id,
  })

  // One activation signal per import, not one per row (#1764): a 500-row CSV
  // would otherwise outweigh every manual record in the DAU count. Income-only
  // imports write no CashTransactions, so they are not a record here.
  if (result.expenseCount > 0) {
    await captureServer(user.id, 'record_created', {
      via: 'import',
      count: result.expenseCount,
      group_id: group.id,
    })
  }

  return {
    batchId: result.batchId,
    rollbackDeadline: result.createdAt.getTime() + ROLLBACK_WINDOW_MS,
    importedCount: input.rows.length,
    errorCount: input.errors.length,
  }
})

/** Rollback is offered for 24h after an import. The history list uses it to
 *  show / hide the button; `rollbackImportBatch` enforces it against the DB
 *  clock so a hidden button is not the only guard. */
const ROLLBACK_WINDOW_MS = 24 * 60 * 60 * 1000

export const rollbackImportBatch = action(async (batchId: string): Promise<void> => {
  if (!batchId || typeof batchId !== 'string') {
    throw actionError('import_batch_id_invalid')
  }

  const { group } = await getViewerWriteContext()

  await db.transaction(async (tx) => {
    // Edits take a shared chapter lock before replacing rows. Wait for them
    // before scanning the batch so their new versions are visible to rollback.
    await tx
      .select({ id: groupEpochs.id })
      .from(groupEpochs)
      .where(and(eq(groupEpochs.groupId, group.id), isNull(groupEpochs.endedAt)))
      .for('no key update')

    const [batch] = await tx
      .select({
        id: importBatches.id,
        groupId: importBatches.groupId,
        status: importBatches.status,
        rolledBackAt: importBatches.rolledBackAt,
        // Both judged on the DB clock, inside this transaction. Column names
        // are written out qualified: drizzle renders a single-table select's
        // columns unqualified, which inside the subquery would bind to
        // "GroupEpochs" instead of the batch.
        withinWindow: sql<boolean>`"ImportBatches"."created_at" > now() - make_interval(secs => ${ROLLBACK_WINDOW_MS / 1000})`,
        // The batch must belong to the group's open chapter. Anchored on the
        // open GroupEpochs row: no open epoch => NULL => false => refused.
        inOpenChapter: sql<boolean>`coalesce("ImportBatches"."created_at" >= (
          SELECT ge.started_at FROM "GroupEpochs" ge
          WHERE ge.group_id = "ImportBatches"."group_id"
            AND ge.ended_at IS NULL
        ), false)`,
      })
      .from(importBatches)
      .where(eq(importBatches.id, batchId))
      .limit(1)
      .for('update')

    if (!batch) throw actionError('import_batch_not_found')
    if (batch.groupId !== group.id) throw actionError('import_rollback_forbidden')
    if (batch.status === 'rolled_back' || batch.rolledBackAt !== null) {
      throw actionError('import_already_rolled_back')
    }
    if (!batch.inOpenChapter) throw actionError('import_rollback_chapter_closed')
    if (!batch.withinWindow) throw actionError('import_rollback_expired')

    const now = new Date()

    // Soft delete to keep the audit trail consistent with editing semantics.
    // Rows are still queryable for the import batch detail view; balance
    // filters on deletedAt IS NULL so the cache rebuilds correctly.
    //
    // Scoped to the viewer's group: a row tagged with this batch is not
    // guaranteed to still be in the batch's group, and a rollback only ever
    // touches rows in the viewer's own group.
    await tx
      .update(cashTransactions)
      .set({ deletedAt: now })
      .where(
        and(
          eq(cashTransactions.importBatchId, batchId),
          eq(cashTransactions.groupId, group.id),
          isNull(cashTransactions.deletedAt),
        ),
      )

    await tx
      .update(incomeTransactions)
      .set({ deletedAt: now })
      .where(
        and(
          eq(incomeTransactions.importBatchId, batchId),
          eq(incomeTransactions.groupId, group.id),
          isNull(incomeTransactions.deletedAt),
        ),
      )

    await tx
      .update(importBatches)
      .set({ status: 'rolled_back', rolledBackAt: now })
      .where(eq(importBatches.id, batchId))

    await recalcGroupBalance(group.id, tx)
  })

  revalidateAfterImportMutation()
})

export interface ImportBatchSummary {
  id: string
  source: string
  fileName: string
  totalRows: number
  importedCount: number
  errorCount: number
  status: string
  createdAt: Date
  rolledBackAt: Date | null
  /** True iff the batch is within the 24h rollback window AND not yet rolled
   *  back. The UI uses this to enable / hide the rollback button. */
  rollbackable: boolean
}

const importHistoryFields = {
  id: importBatches.id,
  source: importBatches.source,
  fileName: importBatches.fileName,
  totalRows: importBatches.totalRows,
  importedCount: importBatches.importedCount,
  errorCount: importBatches.errorCount,
  status: importBatches.status,
  createdAt: importBatches.createdAt,
  rolledBackAt: importBatches.rolledBackAt,
}

export const getImportHistory = action(async (): Promise<ImportBatchSummary[]> => {
  const { group } = await getViewerWriteContext()
  const cutoff = new Date(Date.now() - ROLLBACK_WINDOW_MS).toISOString()
  const rollbackable = sql<boolean>`(
    ${importBatches.rolledBackAt} IS NULL
    AND ${importBatches.status} = 'completed'
    AND ${importBatches.createdAt} > ${cutoff}::timestamptz
  )`

  const ranked = db.select({
    ...importHistoryFields,
    rollbackable: rollbackable.as('rollbackable'),
    rank: sql<number>`row_number() OVER (
      PARTITION BY ${rollbackable}
      ORDER BY ${importBatches.createdAt} DESC, ${importBatches.id} DESC
    )`.as('history_rank'),
  })
    .from(importBatches)
    .where(and(
      eq(importBatches.groupId, group.id),
      openChapterCreatedClause('"ImportBatches"."created_at"', group.id),
    ))
    .as('ranked_imports')

  return db.select({
    id: ranked.id,
    source: ranked.source,
    fileName: ranked.fileName,
    totalRows: ranked.totalRows,
    importedCount: ranked.importedCount,
    errorCount: ranked.errorCount,
    status: ranked.status,
    createdAt: ranked.createdAt,
    rolledBackAt: ranked.rolledBackAt,
    rollbackable: ranked.rollbackable,
  })
    .from(ranked)
    .where(or(ranked.rollbackable, lte(ranked.rank, 5)))
    .orderBy(desc(ranked.createdAt), desc(ranked.id))
})

export interface ImportRollbackSummary {
  fileName: string
  createdAt: Date
  importedCount: number
  deadline: number
  remaining: number
  start: string | null
  end: string | null
}

export const getImportRollbackSummary = action(async (batchId: string): Promise<ImportRollbackSummary> => {
  const { group } = await getViewerWriteContext()
  const [batch] = await db.select({
    fileName: importBatches.fileName,
    createdAt: importBatches.createdAt,
    importedCount: importBatches.importedCount,
    status: importBatches.status,
    rolledBackAt: importBatches.rolledBackAt,
    withinWindow: sql<boolean>`"ImportBatches"."created_at" > now() - make_interval(secs => ${ROLLBACK_WINDOW_MS / 1000})`,
    inOpenChapter: sql<boolean>`coalesce(${openChapterCreatedClause('"ImportBatches"."created_at"', group.id)}, false)`,
  })
    .from(importBatches)
    .where(and(eq(importBatches.id, batchId), eq(importBatches.groupId, group.id)))
    .limit(1)
  if (!batch) throw actionError('import_batch_not_found')
  if (batch.status === 'rolled_back' || batch.rolledBackAt !== null) {
    throw actionError('import_already_rolled_back')
  }
  if (!batch.inOpenChapter) throw actionError('import_rollback_chapter_closed')

  if (!batch.withinWindow) throw actionError('import_rollback_expired')

  // Cash dates are stored at UTC noon, while income dates are already SQL dates.
  const [impact] = await db.execute<Pick<ImportRollbackSummary, 'remaining' | 'start' | 'end'>>(sql`
    SELECT count(*)::int AS remaining, min(day)::text AS start, max(day)::text AS "end"
    FROM (
      SELECT ("transacted_at" AT TIME ZONE 'UTC')::date AS day
      FROM "CashTransactions"
      WHERE "import_batch_id" = ${batchId} AND "group_id" = ${group.id} AND "deleted_at" IS NULL
      UNION ALL
      SELECT "occurred_at" AS day
      FROM "IncomeTransactions"
      WHERE "import_batch_id" = ${batchId} AND "group_id" = ${group.id} AND "deleted_at" IS NULL
    ) AS live_rows
  `)
  return {
    fileName: batch.fileName,
    createdAt: batch.createdAt,
    importedCount: batch.importedCount,
    deadline: batch.createdAt.getTime() + ROLLBACK_WINDOW_MS,
    ...impact,
  }
})

/**
 * Lightweight count exposed for `getImportHistory`-less surfaces (e.g. unit
 * tests). Kept here so the action file owns every import-batch query. Same
 * scope as `getImportHistory`: the open chapter only.
 */
export const countImportBatches = action(async (): Promise<number> => {
  const { group } = await getViewerWriteContext()
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(importBatches)
    .where(and(
      eq(importBatches.groupId, group.id),
      openChapterCreatedClause('"ImportBatches"."created_at"', group.id),
    ))
  return result[0]?.count ?? 0
})
