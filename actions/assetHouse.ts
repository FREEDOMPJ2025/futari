'use server'

import { db } from '@/lib/db/client'
import { assets, cashTransactions, houseDetails } from '@/lib/db/schema'
import { validateHouseInput } from '@/lib/validators'
import { deriveTxnFromPrimaryUser } from '@/lib/primaryUser'
import { recalcGroupBalance } from '@/lib/db/queries/balance'
import { encrypt, decrypt, aadFor } from '@/lib/crypto'
import { eq, and, isNull } from 'drizzle-orm'
import { requireViewerGroup } from '@/lib/auth/viewer'
import { writableAsset } from '@/lib/auth/asset'
import { getViewerWriteContext } from '@/lib/actionContext'
import { revalidateAfterAssetMutation } from '@/lib/revalidate'
import { captureServer, isUserFirstNonDeletedRecord } from '@/lib/analytics/server'
import { action, actionError } from '@/lib/action-errors'
import { encryptForInsert } from '@/lib/assetEncrypt'

// ── House ──────────────────────────────────────────────────────────────────

export interface CreateHouseInput {
  name: string
  address?: string | null
  purchasedAt?: string | null
  purchasePrice?: number | null
  notes?: string | null
}

export const createHouse = action(async (input: CreateHouseInput): Promise<{ id: string }> => {
  'use server'
  const validated = validateHouseInput(input)
  // Same write gate as createCar: the purchase price records a CashTransaction.
  const { user: viewer, group } = await getViewerWriteContext()

  const { created, firstRecord, hasPurchase } = await db.transaction(async (tx) => {
    const [asset] = await tx
      .insert(assets)
      .values({ groupId: group.id, type: 'house', name: validated.name, notes: validated.notes })
      .returning({ id: assets.id })
    await tx.insert(houseDetails).values({
      assetId: asset.id,
      owner: viewer.id,
      // #837 — address stored encrypted only (legacy `address` dropped).
      // Nullable: undefined/null/blank → NULL, a value → encrypted.
      addressEncrypted: encryptForInsert(validated.address, aadFor('HouseDetails', 'address_encrypted', asset.id)),
      purchasedAt: validated.purchasedAt,
      purchasePrice: validated.purchasePrice,
    })

    let firstRecord = false
    let hasPurchase = false
    if (validated.purchasePrice) {
      const partnerId =
        group.memberB && group.memberB !== viewer.id
          ? group.memberB
          : group.memberA !== viewer.id
            ? group.memberA
            : null
      const partner = partnerId ? { id: partnerId } : null
      const { paidBy, splitType } = deriveTxnFromPrimaryUser(
        viewer.id,
        { id: viewer.id },
        partner,
      )

      await tx.insert(cashTransactions).values({
        groupId: group.id,
        assetId: asset.id,
        fuelLogId: null,
        paidBy,
        amount: validated.purchasePrice,
        splitType,
        category: 'housing',
        description: `購入 · ${validated.name}`,
        transactedAt: validated.purchasedAt
          ? new Date(`${validated.purchasedAt}T00:00:00`)
          : new Date(),
      })

      await recalcGroupBalance(group.id, tx)
      firstRecord = await isUserFirstNonDeletedRecord(tx, viewer.id, group.id)
      hasPurchase = true
    }

    return { created: asset, firstRecord, hasPurchase }
  })

  revalidateAfterAssetMutation(null, { affectsRecords: true, affectsDashboard: true })
  if (firstRecord) {
    await captureServer(viewer.id, 'first_record_created', { via: 'asset_purchase' })
  }
  // The purchase pair is a record whoever paid it (#1764).
  if (hasPurchase) {
    await captureServer(viewer.id, 'record_created', { via: 'asset_purchase', group_id: group.id })
  }
  await captureServer(viewer.id, 'asset_created', { asset_type: 'house', group_id: group.id })
  return { id: created.id }
})

export interface EditHouseInput {
  id: string
  name: string
  address?: string | null
  purchasedAt?: string | null
  purchasePrice?: number | null
  notes?: string | null
}

export const editHouse = action(async (input: EditHouseInput): Promise<void> => {
  'use server'
  const validated = validateHouseInput(input)
  const { group } = await requireViewerGroup()

  await db.transaction(async (tx) => {
    const updated = await tx
      .update(assets)
      .set({ name: validated.name, notes: validated.notes })
      .where(and(
        writableAsset(input.id, group.id),
        eq(assets.type, 'house'),
      ))
      .returning({ id: assets.id })
    if (updated.length === 0) throw actionError('aibutsu_not_found')

    // #837 — address trinary: only touch address_encrypted when the form
    // supplied a value (string = encrypt+set, null = clear). undefined leaves
    // it intact (form starts blank; an unedited field must not wipe it).
    const houseUpdates: {
      purchasedAt: string | null
      purchasePrice: number | null
      addressEncrypted?: string | null
    } = {
      purchasedAt: validated.purchasedAt,
      purchasePrice: validated.purchasePrice,
    }
    if (validated.address !== undefined) {
      houseUpdates.addressEncrypted = validated.address === null ? null : encrypt(validated.address, aadFor('HouseDetails', 'address_encrypted', updated[0].id))
    }

    await tx
      .update(houseDetails)
      .set(houseUpdates)
      .where(eq(houseDetails.assetId, input.id))
  })

  revalidateAfterAssetMutation(input.id)
})

/**
 * #826 — on-demand decryption for the house address. Address is nullable
 * (some houses don't have one recorded), so the encrypted column may be NULL.
 * Like `revealCarPlate`, reads only the encrypted column post-backfill.
 */
export const revealHouseAddress = action(async (assetId: string): Promise<string> => {
  'use server'
  const { group } = await requireViewerGroup()

  const [row] = await db
    .select({
      assetType: assets.type,
      assetDeletedAt: assets.deletedAt,
      addressEncrypted: houseDetails.addressEncrypted,
    })
    .from(assets)
    .leftJoin(houseDetails, eq(houseDetails.assetId, assets.id))
    // #1484 — a frozen copy has nothing to reveal (display fields only) and
    // is never revealed: refused like a missing asset.
    .where(and(eq(assets.id, assetId), eq(assets.groupId, group.id), isNull(assets.frozenAt)))
    .limit(1)
  if (!row || row.assetDeletedAt || row.assetType !== 'house') {
    throw actionError('aibutsu_not_found')
  }

  if (!row.addressEncrypted) throw actionError('field_not_filled')
  return decrypt(row.addressEncrypted, aadFor('HouseDetails', 'address_encrypted', assetId))
})
