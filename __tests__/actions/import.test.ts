import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { seedAuthUsers, deleteAuthUsers } from './_authUser'

// ─── Integration test for actions/import.ts (#607) ───────────────────────
//
// Covers the import + rollback round-trip:
//   - importCsvBatch writes expense rows to CashTransactions and income rows
//     to IncomeTransactions, tags them with import_batch_id, recomputes
//     GroupBalance.
//   - rollbackImportBatch soft-deletes every tagged row and flips the batch
//     status; balance recomputes to the pre-import value.
//
// Real dev DB required (same pattern as other action e2e tests).
// ──────────────────────────────────────────────────────────────────────────

function loadEnvLocal() {
  const envPath = resolve(__dirname, '../../.env.local')
  if (!existsSync(envPath)) return
  const text = readFileSync(envPath, 'utf-8')
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = val
  }
}
loadEnvLocal()
// Each test seeds over the network (incl. an auth.users row, #1710); the default
// 5 s is too tight against dev.
vi.setConfig({ testTimeout: 60_000 })

let mockUserId: string = ''
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: mockUserId } }, error: null }),
    },
  }),
}))

vi.mock('next/cache', () => ({
  revalidatePath: () => {},
  revalidateTag: () => {},
}))

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => null,
    getAll: () => [],
    has: () => false,
    set: () => {},
    delete: () => {},
  }),
  headers: async () => new Headers(),
}))

const { db } = await import('@/lib/db/client')
const {
  profiles,
  oikosGroups,
  groupBalance,
  groupEpochs,
  cashTransactions,
  incomeTransactions,
  importBatches,
  importErrors,
} = await import('@/lib/db/schema')
const { getImportRollbackSummary, importCsvBatch, rollbackImportBatch, getImportHistory } = await import('@/actions/import')
const { createTransaction, editTransaction } = await import('@/actions/transaction')
const { editIncome } = await import('@/actions/income')
const { eq } = await import('drizzle-orm')
const { unwrapAction } = await import('@/lib/action-errors')

beforeAll(() => {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL not set; ensure .env.local has DATABASE_URL.')
  }
})

interface SeedRefs {
  userId: string
  groupId: string
  batchIds: string[]
  partnerId: string | null
}

async function seedGroup(withPartner = false): Promise<SeedRefs> {
  const partnerId = withPartner ? randomUUID() : null
  const userId = randomUUID()
  const epochStartedAt = new Date('2026-01-01T00:00:00Z')

  await db.insert(profiles).values({ id: userId, displayName: 'TEST_607_user' })
  await seedAuthUsers([{ id: userId, displayName: 'TEST_607_user' }])

  if (partnerId) {
    await db.insert(profiles).values({ id: partnerId, displayName: 'TEST_607_partner' })
    await seedAuthUsers([{ id: partnerId, displayName: 'TEST_607_partner' }])
  }

  const [group] = await db
    .insert(oikosGroups)
    .values({
      name: 'TEST_607_group',
      memberA: userId,
      memberB: partnerId,
      currentEpochStartedAt: epochStartedAt,
    })
    .returning({ id: oikosGroups.id })

  await db.insert(groupBalance).values({ groupId: group.id, balance: 0, version: 0 })

  await db.insert(groupEpochs).values({
    groupId: group.id,
    startedAt: epochStartedAt,
    memberAId: userId,
    memberBId: partnerId,
  })

  return { userId, groupId: group.id, batchIds: [], partnerId }
}

async function cleanup(refs: SeedRefs) {
  await db.delete(cashTransactions).where(eq(cashTransactions.groupId, refs.groupId))
  await db.delete(incomeTransactions).where(eq(incomeTransactions.groupId, refs.groupId))
  for (const batchId of refs.batchIds) {
    await db.delete(importErrors).where(eq(importErrors.batchId, batchId))
    await db.delete(importBatches).where(eq(importBatches.id, batchId))
  }
  await db.delete(groupEpochs).where(eq(groupEpochs.groupId, refs.groupId))
  await db.delete(groupBalance).where(eq(groupBalance.groupId, refs.groupId))
  await db.delete(oikosGroups).where(eq(oikosGroups.id, refs.groupId))
  await deleteAuthUsers(refs.partnerId ? [refs.userId, refs.partnerId] : [refs.userId])
  if (refs.partnerId) await db.delete(profiles).where(eq(profiles.id, refs.partnerId))
  await db.delete(profiles).where(eq(profiles.id, refs.userId))
}

describe('actions/import.ts — round-trip (#607)', () => {
  let activeRefs: SeedRefs | null = null

  afterEach(async () => {
    if (activeRefs) {
      try { await cleanup(activeRefs) } catch (e) { console.error('cleanup failed', e) }
      activeRefs = null
    }
  })

  it('writes expense + income rows tagged with batch id and updates counts', async () => {
    const refs = await seedGroup()
    activeRefs = refs
    mockUserId = refs.userId

    const result = unwrapAction(await importCsvBatch({
      source: 'honeydue',
      fileName: 'test.csv',
      totalRows: 3,
      rows: [
        {
          type: 'expense',
          amount: 100,
          date: '2026-02-01',
          category: 'dining',
          description: 'lunch',
          paidBy: 'a',
          splitType: 'all_mine',
        },
        {
          type: 'expense',
          amount: 250,
          date: '2026-02-02',
          category: 'dining',
          description: 'dinner',
          paidBy: 'a',
          splitType: 'all_mine',
        },
        {
          type: 'income',
          amount: 50000,
          date: '2026-02-03',
          category: 'salary',
          description: 'payroll',
          paidBy: 'a',
          splitType: 'all_mine',
        },
      ],
      errors: [
        {
          rowNumber: 5,
          rawRow: { date: 'bad' },
          errorType: 'invalid_date',
          errorDetail: 'unparseable',
        },
      ],
    }))

    refs.batchIds.push(result.batchId)

    expect(result.importedCount).toBe(3)
    expect(result.errorCount).toBe(1)

    const cashRows = await db
      .select()
      .from(cashTransactions)
      .where(eq(cashTransactions.importBatchId, result.batchId))
    expect(cashRows).toHaveLength(2)
    expect(cashRows.every((r) => r.deletedAt === null)).toBe(true)

    const incomeRows = await db
      .select()
      .from(incomeTransactions)
      .where(eq(incomeTransactions.importBatchId, result.batchId))
    expect(incomeRows).toHaveLength(1)

    const errs = await db
      .select()
      .from(importErrors)
      .where(eq(importErrors.batchId, result.batchId))
    expect(errs).toHaveLength(1)

    const [batch] = await db
      .select()
      .from(importBatches)
      .where(eq(importBatches.id, result.batchId))
      .limit(1)
    expect(batch.status).toBe('completed')
    expect(batch.importedCount).toBe(3)
    expect(batch.errorCount).toBe(1)
  })

  it('rolls back edited and untouched import rows, preserving the exact pre-import balance', async () => {
    const refs = await seedGroup(true)
    activeRefs = refs
    mockUserId = refs.userId

    const expense = {
      payerId: refs.userId,
      amount: 100,
      category: 'dining',
      description: 'manual expense',
      transactedAt: '2026-03-09',
      splitType: 'half' as const,
    }
    const manual = unwrapAction(await createTransaction(expense))
    const manualEdit = unwrapAction(await editTransaction({
      ...expense, oldId: manual.id, amount: 160, category: 'transit',
    }))
    async function balance() {
      const [snapshot] = await db.select({ balance: groupBalance.balance })
        .from(groupBalance).where(eq(groupBalance.groupId, refs.groupId))
      return snapshot.balance
    }
    const before = await balance()
    expect(before).toBe(80)

    const { batchId, rollbackDeadline } = unwrapAction(await importCsvBatch({
      source: 'spendee',
      fileName: 'rollback.csv',
      totalRows: 3,
      rows: [
        {
          type: 'expense',
          amount: 80,
          date: '2026-03-10',
          category: 'transit',
          description: 'taxi',
          paidBy: 'a',
          splitType: 'half',
        },
        {
          type: 'expense', amount: 40, date: '2026-03-12', category: 'dining',
          description: 'untouched expense', paidBy: 'a', splitType: 'half',
        },
        {
          type: 'income',
          amount: 1000,
          date: '2026-03-11',
          category: 'gift',
          description: 'red envelope',
          paidBy: 'a',
          splitType: 'all_mine',
        },
      ],
      errors: [],
    }))
    refs.batchIds.push(batchId)

    const [oldCash, untouchedCash] = await db.select().from(cashTransactions)
      .where(eq(cashTransactions.importBatchId, batchId)).orderBy(cashTransactions.transactedAt)
    const [oldIncome] = await db.select().from(incomeTransactions)
      .where(eq(incomeTransactions.importBatchId, batchId))

    const editedCash = unwrapAction(await editTransaction({
      ...expense, oldId: oldCash.id, amount: 200, category: 'dining', transactedAt: '2026-03-15',
    }))
    const editedIncome = unwrapAction(await editIncome({
      oldId: oldIncome.id, recipientId: refs.userId, amount: 1250, category: 'salary', occurredAt: '2026-03-16',
    }))

    expect(await balance()).toBe(before + 120)
    expect(unwrapAction(await getImportRollbackSummary(batchId))).toMatchObject({
      fileName: 'rollback.csv',
      importedCount: 3,
      deadline: rollbackDeadline,
      remaining: 3,
      start: '2026-03-12',
      end: '2026-03-16',
    })

    unwrapAction(await rollbackImportBatch(batchId))
    expect(await balance()).toBe(before)
    const [manualRow] = await db.select().from(cashTransactions).where(eq(cashTransactions.id, manualEdit.id))
    expect(manualRow).toMatchObject({ importBatchId: null, deletedAt: null, amount: 160, category: 'transit' })

    const cashRows = await db
      .select()
      .from(cashTransactions)
      .where(eq(cashTransactions.importBatchId, batchId))
    expect(cashRows.map((row) => row.id)).toEqual(expect.arrayContaining([oldCash.id, untouchedCash.id, editedCash.id]))
    expect(cashRows.find((row) => row.id === editedCash.id)).toMatchObject({ amount: 200, category: 'dining' })
    expect(cashRows.every((r) => r.deletedAt !== null)).toBe(true)

    const incomeRows = await db
      .select()
      .from(incomeTransactions)
      .where(eq(incomeTransactions.importBatchId, batchId))
    expect(incomeRows.map((row) => row.id)).toEqual(expect.arrayContaining([oldIncome.id, editedIncome.id]))
    expect(incomeRows.find((row) => row.id === editedIncome.id)).toMatchObject({ amount: 1250, category: 'salary' })
    expect(incomeRows.every((r) => r.deletedAt !== null)).toBe(true)

    const [batch] = await db
      .select()
      .from(importBatches)
      .where(eq(importBatches.id, batchId))
      .limit(1)
    expect(batch.status).toBe('rolled_back')
    expect(batch.rolledBackAt).not.toBeNull()

    // Second rollback rejects (idempotent guard).
    expect(await rollbackImportBatch(batchId)).toEqual({ ok: false, code: 'import_already_rolled_back' })
  })

  it('getImportHistory returns recent batches with rollbackable flag', async () => {
    const refs = await seedGroup()
    activeRefs = refs
    mockUserId = refs.userId

    const { batchId } = unwrapAction(await importCsvBatch({
      source: 'cwmoney',
      fileName: 'history.csv',
      totalRows: 1,
      rows: [
        {
          type: 'expense',
          amount: 42,
          date: '2026-04-01',
          category: 'other',
          description: 'misc',
          paidBy: 'a',
          splitType: 'all_mine',
        },
      ],
      errors: [],
    }))
    refs.batchIds.push(batchId)

    const history = unwrapAction(await getImportHistory())
    expect(history.length).toBeGreaterThan(0)
    const ours = history.find((b) => b.id === batchId)
    expect(ours).toBeDefined()
    expect(ours!.rollbackable).toBe(true)
    expect(ours!.status).toBe('completed')
  })

  it('lists a sixth rollbackable batch plus only five non-rollbackable batches, in date order', async () => {
    const refs = await seedGroup()
    activeRefs = refs
    mockUserId = refs.userId
    const hour = 60 * 60 * 1000
    const now = Date.now()
    const ages = [1, 2, 3, 4, 5, 6, 7, 25, 26, 27, 28, 29]
    const seeded = ages.map((age) => ({
      id: randomUUID(),
      groupId: refs.groupId,
      importedBy: refs.userId,
      source: 'generic',
      fileName: 'history.csv',
      totalRows: 1,
      importedCount: 1,
      status: age === 1 ? 'rolled_back' : 'completed',
      rolledBackAt: age === 1 ? new Date(now) : null,
      createdAt: new Date(now - age * hour),
    }))
    await db.insert(importBatches).values(seeded)
    refs.batchIds.push(...seeded.map((batch) => batch.id))

    const history = unwrapAction(await getImportHistory())
    expect(history.map((batch) => batch.id)).toEqual(seeded.slice(0, 11).map((batch) => batch.id))
    expect(history.filter((batch) => batch.rollbackable).map((batch) => batch.id))
      .toEqual(seeded.slice(1, 7).map((batch) => batch.id))
  })

  it("stores an expense row with category 'settle' as other (#1541)", async () => {
    const refs = await seedGroup()
    activeRefs = refs
    mockUserId = refs.userId

    const result = unwrapAction(await importCsvBatch({
      source: 'generic',
      fileName: 'settle.csv',
      totalRows: 1,
      rows: [{
        type: 'expense', amount: 100, date: '2026-02-01', category: 'settle',
        description: 'x', paidBy: 'a', splitType: 'all_mine',
      }],
      errors: [],
    }))
    refs.batchIds.push(result.batchId)

    const rows = await db.select().from(cashTransactions).where(eq(cashTransactions.importBatchId, result.batchId))
    expect(rows.map((r) => r.category)).toEqual(['other'])
  })

  it('rejects rows with non-positive amount', async () => {
    const refs = await seedGroup()
    activeRefs = refs
    mockUserId = refs.userId

    expect(
      await importCsvBatch({
        source: 'generic',
        fileName: 'bad.csv',
        totalRows: 1,
        rows: [
          {
            type: 'expense',
            amount: 0,
            date: '2026-04-01',
            category: 'other',
            description: 'zero',
            paidBy: 'a',
            splitType: 'all_mine',
          },
        ],
        errors: [],
      }),
    ).toEqual({ ok: false, code: 'import_row_invalid_amount', params: { row: '1' } })
  })
})
