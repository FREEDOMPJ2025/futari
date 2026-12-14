'use server'

import { db } from '@/lib/db/client'
import { assets, childDetails } from '@/lib/db/schema'
import { validateChildInput } from '@/lib/validators'
import { randomUUID } from 'crypto'
import { encrypt, decrypt, aadFor } from '@/lib/crypto'
import { eq, and, isNull } from 'drizzle-orm'
import { requireViewerGroup } from '@/lib/auth/viewer'
import { writableAsset } from '@/lib/auth/asset'
import { revalidateAfterAssetMutation } from '@/lib/revalidate'
import { captureServer } from '@/lib/analytics/server'
import { action, actionError } from '@/lib/action-errors'
import { encryptForInsert } from '@/lib/assetEncrypt'

// ── Child ──────────────────────────────────────────────────────────────────

export interface CreateChildInput {
  /** Display nickname (e.g. 「小白」). Stored plaintext on `Assets.name`. */
  name: string
  nickname?: string | null
  gender?: 'male' | 'female' | 'other' | null
  birthday?: string | null
  nationalId?: string | null
  nhiNo?: string | null
  /** #826 — encrypted full name (e.g. 「陳小白」). Trinary semantics same
   *  as nationalId / nhiNo. Optional; pre-rollout child rows have no
   *  encrypted full name and the reveal row hides itself. */
  fullName?: string | null
  bloodType?: string | null
  hospital?: string | null
  heightCm?: number | null
  weightG?: number | null
  notes?: string | null
}

export interface EditChildInput extends CreateChildInput {
  id: string
}

export const createChild = action(async (input: CreateChildInput): Promise<{ id: string }> => {
  'use server'
  const validated = validateChildInput(input)
  const { user, group } = await requireViewerGroup()

  // #1287 — Assets.id is generated here (not by the DB default) so the
  // name_encrypted AAD can bind to the row's primary key before the INSERT.
  // The same value goes to `.values({ id })` and to aadFor.
  const assetId = randomUUID()

  const [created] = await db.transaction(async (tx) => {
    const [asset] = await tx
      .insert(assets)
      .values({
        id: assetId,
        groupId: group.id,
        type: 'child',
        name: validated.name,
        // #826 — encrypted full name on the Asset row. Display name stays on
        // `name` (plaintext) so list / header / sibling-rail queries don't
        // need to decrypt for casual reads.
        nameEncrypted: encryptForInsert(validated.fullName, aadFor('Assets', 'name_encrypted', assetId)),
        notes: validated.notes,
      })
      .returning({ id: assets.id })
    await tx.insert(childDetails).values({
      assetId: asset.id,
      birthday: validated.birthday,
      gender: validated.gender,
      idNumberEncrypted: encryptForInsert(validated.nationalId, aadFor('ChildDetails', 'id_number_encrypted', asset.id)),
      insuranceIdEncrypted: encryptForInsert(validated.nhiNo, aadFor('ChildDetails', 'insurance_id_encrypted', asset.id)),
      nickname: validated.nickname,
      hospital: validated.hospital,
      bloodType: validated.bloodType,
      heightCm: validated.heightCm,
      weightG: validated.weightG,
    })
    return [asset]
  })

  revalidateAfterAssetMutation()
  await captureServer(user.id, 'asset_created', { asset_type: 'child', group_id: group.id })
  return { id: created.id }
})

export const editChild = action(async (input: EditChildInput): Promise<void> => {
  'use server'
  const validated = validateChildInput(input)
  const { group } = await requireViewerGroup()

  // Trinary PII handling: build the partial column updates lazily so a
  // "no change" (undefined) input doesn't touch the encrypted column. Only
  // explicit clear (null) or set (string) writes the column.
  //
  // Why this matters: AssetSheet now starts these fields empty (we never
  // hand plaintext to the client), so an unedited form produces undefined.
  // If we coerced undefined → null we'd silently wipe everyone's existing
  // PII the first time anyone edited any unrelated field.
  const piiUpdates: {
    idNumberEncrypted?: string | null
    insuranceIdEncrypted?: string | null
  } = {}
  if (validated.nationalId !== undefined) {
    piiUpdates.idNumberEncrypted = validated.nationalId === null ? null : encrypt(validated.nationalId, aadFor('ChildDetails', 'id_number_encrypted', input.id))
  }
  if (validated.nhiNo !== undefined) {
    piiUpdates.insuranceIdEncrypted = validated.nhiNo === null ? null : encrypt(validated.nhiNo, aadFor('ChildDetails', 'insurance_id_encrypted', input.id))
  }
  // #826 — full name lives on the Assets row (not childDetails). Same trinary
  // semantics: undefined leaves the column untouched, null clears it, string
  // encrypts and sets.
  const assetUpdates: { name: string; notes: string | null; nameEncrypted?: string | null } = {
    name: validated.name,
    notes: validated.notes,
  }
  if (validated.fullName !== undefined) {
    assetUpdates.nameEncrypted = validated.fullName === null ? null : encrypt(validated.fullName, aadFor('Assets', 'name_encrypted', input.id))
  }

  await db.transaction(async (tx) => {
    const updated = await tx
      .update(assets)
      .set(assetUpdates)
      .where(and(
        writableAsset(input.id, group.id),
        eq(assets.type, 'child'),
      ))
      .returning({ id: assets.id })
    if (updated.length === 0) throw actionError('aibutsu_not_found')
    // #1287 — the ciphertexts above were bound to `input.id`. Postgres matches
    // uuid literals case-insensitively (and accepts brace / no-hyphen forms),
    // so a non-canonical id would find the row yet bind an AAD the reveal
    // (canonical id) can never reproduce. Refuse it; throwing rolls back.
    if (updated[0].id !== input.id) throw actionError('aibutsu_not_found')

    // INSERT path runs only when no row exists yet — same encryption rules as
    // createChild (undefined / null → NULL column; string → encrypted).
    await tx
      .insert(childDetails)
      .values({
        assetId: input.id,
        birthday: validated.birthday,
        gender: validated.gender,
        idNumberEncrypted: encryptForInsert(validated.nationalId, aadFor('ChildDetails', 'id_number_encrypted', input.id)),
        insuranceIdEncrypted: encryptForInsert(validated.nhiNo, aadFor('ChildDetails', 'insurance_id_encrypted', input.id)),
        nickname: validated.nickname,
        hospital: validated.hospital,
        bloodType: validated.bloodType,
        heightCm: validated.heightCm,
        weightG: validated.weightG,
      })
      .onConflictDoUpdate({
        target: childDetails.assetId,
        set: {
          birthday: validated.birthday,
          gender: validated.gender,
          ...piiUpdates,
          nickname: validated.nickname,
          hospital: validated.hospital,
          bloodType: validated.bloodType,
          heightCm: validated.heightCm,
          weightG: validated.weightG,
        },
      })
  })

  revalidateAfterAssetMutation(input.id)
})

/**
 * On-demand decryption for child PII fields. The detail page never receives
 * plaintext; instead it calls this server action when the user taps "顯示" on a
 * masked row. Authorisation is double-gated (group ownership + asset.type) so
 * a malicious client can't lift PII from another household by guessing UUIDs.
 *
 * Returns the plaintext value. Throws on cross-group access, wrong asset
 * type, soft-deleted asset, or null column (nothing stored).
 */
export const revealChildPii = action(async (
  assetId: string,
  field: 'nationalId' | 'nhiNo',
): Promise<string> => {
  'use server'
  const { group } = await requireViewerGroup()

  const [row] = await db
    .select({
      assetType: assets.type,
      assetDeletedAt: assets.deletedAt,
      idNumberEncrypted: childDetails.idNumberEncrypted,
      insuranceIdEncrypted: childDetails.insuranceIdEncrypted,
    })
    .from(assets)
    .leftJoin(childDetails, eq(childDetails.assetId, assets.id))
    // #1484 — a frozen copy has nothing to reveal (display fields only) and
    // is never revealed: refused like a missing asset.
    .where(and(eq(assets.id, assetId), eq(assets.groupId, group.id), isNull(assets.frozenAt)))
    .limit(1)
  if (!row || row.assetDeletedAt || row.assetType !== 'child') {
    throw actionError('aibutsu_not_found')
  }

  const ciphertext = field === 'nationalId' ? row.idNumberEncrypted : row.insuranceIdEncrypted
  if (!ciphertext) throw actionError('field_not_filled')

  return decrypt(
    ciphertext,
    field === 'nationalId'
      ? aadFor('ChildDetails', 'id_number_encrypted', assetId)
      : aadFor('ChildDetails', 'insurance_id_encrypted', assetId),
  )
})

/**
 * #826 — on-demand decryption for the child's encrypted full name. The
 * display name (`Assets.name`) is the nickname rendered everywhere; this
 * action returns the encrypted real full name on tap. Throws if no
 * encrypted value is stored — pre-rollout child rows have only the
 * legacy plaintext `name` column populated, and the detail page hides
 * the reveal row in that case.
 */
export const revealChildName = action(async (assetId: string): Promise<string> => {
  'use server'
  const { group } = await requireViewerGroup()

  const [row] = await db
    .select({
      assetType: assets.type,
      assetDeletedAt: assets.deletedAt,
      nameEncrypted: assets.nameEncrypted,
    })
    .from(assets)
    // #1484 — a frozen copy has nothing to reveal (display fields only) and
    // is never revealed: refused like a missing asset.
    .where(and(eq(assets.id, assetId), eq(assets.groupId, group.id), isNull(assets.frozenAt)))
    .limit(1)
  if (!row || row.assetDeletedAt || row.assetType !== 'child') {
    throw actionError('aibutsu_not_found')
  }
  if (!row.nameEncrypted) throw actionError('field_not_filled')
  return decrypt(row.nameEncrypted, aadFor('Assets', 'name_encrypted', assetId))
})
