'use server'

import { db } from '@/lib/db/client'
import { assets, carDetails, cashTransactions } from '@/lib/db/schema'
import { validateCarInput } from '@/lib/validators'
import { deriveTxnFromPrimaryUser } from '@/lib/primaryUser'
import { recalcGroupBalance } from '@/lib/db/queries/balance'
import { encrypt, decrypt, aadFor } from '@/lib/crypto'
import { eq, and, isNull } from 'drizzle-orm'
import { requireViewerGroup } from '@/lib/auth/viewer'
import { writableAsset } from '@/lib/auth/asset'
import { assertMemberInGroup } from '@/lib/auth/member'
import { getViewerWriteContext } from '@/lib/actionContext'
import { revalidateAfterAssetMutation } from '@/lib/revalidate'
import { captureServer, isUserFirstNonDeletedRecord } from '@/lib/analytics/server'
import type { GasFuelType } from '@/lib/fuel'
import { action, actionError } from '@/lib/action-errors'

export interface CreateCarInput {
  name: string
  plate: string
  purchasedAt?: string | null
  purchasePrice?: number | null
  primaryUserId?: string | null
  fuelType?: GasFuelType
  color?: string | null
  year?: number | null
  brand?: string | null
  model?: string | null
  initialOdometer?: number | null
  notes?: string | null
}

/**
 * Atomically creates an Asset (type='car') + CarDetails. When `purchasePrice`
 * is supplied (>0), ALSO inserts a paired CashTransaction (category='transit',
 * description='購入 · {name}', fuel_log_id=NULL) under the same DB transaction
 * and recalcs the group balance — this is the "purchase" half of the Slice 2
 * dual-write contract. paidBy / splitType are derived from primaryUserId via
 * deriveTxnFromPrimaryUser (solo → all_mine; 共用 → half + viewer; otherwise
 * all_mine pointing at whoever the primary user is).
 *
 * transactedAt falls back to NOW() when purchasedAt is null (Q16 D1) — the
 * user explicitly opted to skip the date, so we anchor to creation time.
 */
export const createCar = action(async (input: CreateCarInput): Promise<{ id: string }> => {
  const validated = validateCarInput(input)
  // #837 — plate is required on create (the form enforces it too); the
  // validator's trinary only yields a string when a value was supplied.
  // Checked before auth so a blank plate fails fast, matching the old
  // validate-then-reject ordering. Captured into a local so the narrowing
  // survives into the transaction closure below.
  if (typeof validated.plate !== 'string') throw actionError('plate_empty')
  const plate = validated.plate

  // Records a purchase CashTransaction when purchasePrice is set, so it goes
  // through the same past-chapter write gate as every other ledger write.
  const { user: viewer, group } = await getViewerWriteContext()
  if (validated.primaryUserId !== null) {
    assertMemberInGroup(validated.primaryUserId, group, 'primary_user_not_in_group')
  }

  const { created, firstRecord, hasPurchase } = await db.transaction(async (tx) => {
    const [asset] = await tx
      .insert(assets)
      .values({ groupId: group.id, type: 'car', name: validated.name, notes: validated.notes })
      .returning({ id: assets.id })
    await tx.insert(carDetails).values({
      assetId: asset.id,
      // #837 — encrypted column is the only store; legacy `plate` was dropped.
      plateEncrypted: encrypt(plate, aadFor('CarDetails', 'plate_encrypted', asset.id)),
      purchasedAt: validated.purchasedAt,
      purchasePrice: validated.purchasePrice,
      primaryUserId: validated.primaryUserId,
      fuelType: validated.fuelType,
      color: validated.color,
      year: validated.year,
      brand: validated.brand,
      model: validated.model,
      initialOdometer: validated.initialOdometer,
    })

    // Auto-create a paired purchase CashTransaction when purchasePrice was set.
    // validateCarInput already enforces `purchasePrice > 0` (positive integer)
    // when present, so the truthy check below is sufficient — no need to guard
    // against 0 separately.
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
        validated.primaryUserId,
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
        category: 'transit',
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

  // Auto-tx affects /dashboard + /records too; revalidate unconditionally —
  // cheap, and keeps the call site simple.
  revalidateAfterAssetMutation(null, { affectsRecords: true, affectsDashboard: true })

  // Milestone signal (#891, not the activation metric — see #1127): purchase pair may be the viewer's first record.
  if (firstRecord) {
    await captureServer(viewer.id, 'first_record_created', { via: 'asset_purchase' })
  }
  // The purchase pair is a record whoever paid it (#1764).
  if (hasPurchase) {
    await captureServer(viewer.id, 'record_created', { via: 'asset_purchase', group_id: group.id })
  }
  // Feature-adoption signal (#815).
  await captureServer(viewer.id, 'asset_created', { asset_type: 'car', group_id: group.id })

  return { id: created.id }
})

export interface EditCarInput {
  id: string
  name: string
  // #837 — plate trinary: undefined = keep existing encrypted value,
  // null = clear, string = set. The form never receives plaintext.
  plate?: string | null
  purchasedAt: string | null
  purchasePrice: number | null
  // #1589 — primary-user trinary, like plate: undefined = keep the stored
  // value, null / '' = 共用, string = set (must be a current member). The edit
  // sheet sends undefined while the stored primary user has left the ledger
  // (the page never sends their id), so an unrelated edit keeps the car as it
  // was instead of silently making it 共用.
  primaryUserId?: string | null
  fuelType?: GasFuelType
  color?: string | null
  year?: number | null
  brand?: string | null
  model?: string | null
  initialOdometer?: number | null
  notes?: string | null
}

export const editCar = action(async (input: EditCarInput): Promise<void> => {
  const validated = validateCarInput(input)
  // validateCarInput folds undefined into null (共用) — read the trinary from
  // the raw input before that happens.
  const keepPrimaryUser = input.primaryUserId === undefined
  const { group } = await requireViewerGroup()

  await db.transaction(async (tx) => {
    // UPDATE Asset; .returning proves ownership (group_id match + not deleted)
    const updated = await tx
      .update(assets)
      .set({ name: validated.name, notes: validated.notes })
      .where(and(
        writableAsset(input.id, group.id),
        eq(assets.type, 'car'),
      ))
      .returning({ id: assets.id })
    if (updated.length === 0) throw actionError('asset_not_found')

    // A new primary user must be a current member. The value already stored on
    // the car is accepted unchanged even when that person is no longer in the
    // group (removePartner leaves their data in place), so the edit form, which
    // sends the stored value back, keeps working for those cars.
    // #1589 — the current sheet no longer receives that id and sends undefined
    // (keep) instead; the exemption stays for a tab loaded before #1589. It
    // can only re-write the value already stored, never pick a non-member.
    if (
      !keepPrimaryUser &&
      validated.primaryUserId !== null &&
      validated.primaryUserId !== group.memberA &&
      validated.primaryUserId !== group.memberB
    ) {
      const [stored] = await tx
        .select({ primaryUserId: carDetails.primaryUserId })
        .from(carDetails)
        .where(eq(carDetails.assetId, input.id))
        .limit(1)
      if (stored?.primaryUserId !== validated.primaryUserId) {
        throw actionError('primary_user_not_in_group')
      }
    }

    // #837 — plate trinary: only touch plate_encrypted when the form supplied a
    // value (string = encrypt+set, null = clear). undefined leaves it intact —
    // the form starts blank because we never hand plaintext to the client, so
    // an unedited plate field must not wipe the stored value.
    const carUpdates: {
      purchasedAt: string | null
      purchasePrice: number | null
      primaryUserId?: string | null
      fuelType: typeof validated.fuelType
      color: string | null
      year: number | null
      brand: string | null
      model: string | null
      initialOdometer: number | null
      plateEncrypted?: string | null
    } = {
      purchasedAt: validated.purchasedAt,
      purchasePrice: validated.purchasePrice,
      primaryUserId: validated.primaryUserId,
      fuelType: validated.fuelType,
      color: validated.color,
      year: validated.year,
      brand: validated.brand,
      model: validated.model,
      initialOdometer: validated.initialOdometer,
    }
    // #1589 — keep-stored: leave primary_user_id out of the UPDATE entirely.
    if (keepPrimaryUser) delete carUpdates.primaryUserId
    if (validated.plate !== undefined) {
      carUpdates.plateEncrypted = validated.plate === null ? null : encrypt(validated.plate, aadFor('CarDetails', 'plate_encrypted', updated[0].id))
    }

    await tx
      .update(carDetails)
      .set(carUpdates)
      .where(eq(carDetails.assetId, input.id))
  })
  // Per spec E2: do NOT touch the linked purchase transaction (drift allowed)

  // Renamed car needs to flow to AddSheet's asset-picker label on the records page.
  revalidateAfterAssetMutation(input.id, { affectsRecords: true })
})

export const softDeleteCar = action(async (id: string): Promise<void> => {
  const { group } = await requireViewerGroup()

  // Soft delete the Asset row only. Do NOT touch CashTransactions.asset_id —
  // per spec Q7-A we preserve the historical link and let AddSheet display
  // "(已刪除)" when a transaction still references this asset.
  const updated = await db
    .update(assets)
    .set({ deletedAt: new Date() })
    .where(and(
      writableAsset(id, group.id),
      eq(assets.type, 'car'),
    ))
    .returning({ id: assets.id })
  if (updated.length === 0) throw actionError('asset_not_found')

  // Defense-in-depth: a partner viewing the detail page primarily redirects
  // via the realtime asset-changed event, but if the WebSocket dropped, the
  // /assets/${id} bust ensures the next nav reads fresh state and notFound()s
  // cleanly.
  revalidateAfterAssetMutation(id, { affectsRecords: true })
})

/**
 * #826 — on-demand decryption for the car licence plate. Same authorisation
 * shape as `revealChildPii`: scoped to viewer's group, gated by asset.type,
 * refuses soft-deleted rows. The backfill (`scripts/encrypt-existing-pii.mjs`)
 * has populated `plate_encrypted` on every environment, so the encrypted
 * column is the single source of truth — no legacy-plaintext fallback.
 */
export const revealCarPlate = action(async (assetId: string): Promise<string> => {
  'use server'
  const { group } = await requireViewerGroup()

  const [row] = await db
    .select({
      assetType: assets.type,
      assetDeletedAt: assets.deletedAt,
      plateEncrypted: carDetails.plateEncrypted,
    })
    .from(assets)
    .leftJoin(carDetails, eq(carDetails.assetId, assets.id))
    // #1484 — a frozen copy has nothing to reveal (display fields only) and
    // is never revealed: refused like a missing asset.
    .where(and(eq(assets.id, assetId), eq(assets.groupId, group.id), isNull(assets.frozenAt)))
    .limit(1)
  if (!row || row.assetDeletedAt || row.assetType !== 'car') {
    throw actionError('aibutsu_not_found')
  }

  if (!row.plateEncrypted) throw actionError('field_not_filled')
  return decrypt(row.plateEncrypted, aadFor('CarDetails', 'plate_encrypted', assetId))
})
