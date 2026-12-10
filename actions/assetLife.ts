'use server'

import { db } from '@/lib/db/client'
import { assets, petDetails, plantDetails } from '@/lib/db/schema'
import { validateLifeEntityInput, validatePetInput, validatePlantInput } from '@/lib/validators'
import { eq, and } from 'drizzle-orm'
import { requireViewerGroup } from '@/lib/auth/viewer'
import { writableAsset } from '@/lib/auth/asset'
import { revalidateAfterAssetMutation } from '@/lib/revalidate'
import { captureServer } from '@/lib/analytics/server'
import { action, actionError } from '@/lib/action-errors'

// ── Life entity (child / pet / plant) ─────────────────────────────────────

export interface CreateLifeEntityInput {
  type: 'child' | 'pet' | 'plant'
  name: string
}

export const createLifeEntity = action(async (input: CreateLifeEntityInput): Promise<{ id: string }> => {
  const validated = validateLifeEntityInput(input)
  const { user, group } = await requireViewerGroup()

  const [created] = await db
    .insert(assets)
    .values({ groupId: group.id, type: validated.type, name: validated.name })
    .returning({ id: assets.id })

  revalidateAfterAssetMutation()
  await captureServer(user.id, 'asset_created', { asset_type: validated.type, group_id: group.id })
  return { id: created.id }
})

export interface EditLifeEntityInput {
  id: string
  name: string
}

export const editLifeEntity = action(async (input: EditLifeEntityInput): Promise<void> => {
  // Reuse validator for consistent name trimming + length check
  // type field is irrelevant for edit; 'pet' is used as a placeholder
  const { name } = validateLifeEntityInput({ type: 'pet', name: input.name })
  const { group } = await requireViewerGroup()

  const updated = await db
    .update(assets)
    .set({ name })
    .where(and(
      writableAsset(input.id, group.id),
    ))
    .returning({ id: assets.id })
  if (updated.length === 0) throw actionError('aibutsu_not_found')

  revalidateAfterAssetMutation(input.id)
})

export const softDeleteAsset = action(async (assetId: string): Promise<void> => {
  const { group } = await requireViewerGroup()

  const updated = await db
    .update(assets)
    .set({ deletedAt: new Date() })
    .where(and(
      writableAsset(assetId, group.id),
    ))
    .returning({ id: assets.id })
  if (updated.length === 0) throw actionError('aibutsu_not_found')

  revalidateAfterAssetMutation(assetId, { affectsRecords: true })
})

// ── Pet ────────────────────────────────────────────────────────────────────

export interface CreatePetInput {
  name: string
  species?: string | null
  breed?: string | null
  sex?: string | null
  birthDate?: string | null
  adoptedDate?: string | null
  purchaseCost?: number | null
  weightG?: number | null
  chipNo?: string | null
  vet?: string | null
  notes?: string | null
}

export interface EditPetInput extends CreatePetInput {
  id: string
}

export const createPet = action(async (input: CreatePetInput): Promise<{ id: string }> => {
  'use server'
  const validated = validatePetInput(input)
  const { user, group } = await requireViewerGroup()

  const [created] = await db.transaction(async (tx) => {
    const [asset] = await tx
      .insert(assets)
      .values({ groupId: group.id, type: 'pet', name: validated.name, notes: validated.notes })
      .returning({ id: assets.id })
    await tx.insert(petDetails).values({
      assetId: asset.id,
      species: validated.species,
      breed: validated.breed,
      sex: validated.sex,
      birthDate: validated.birthDate,
      adoptedDate: validated.adoptedDate,
      purchaseCost: validated.purchaseCost,
      weightG: validated.weightG,
      chipNo: validated.chipNo,
      vet: validated.vet,
    })
    return [asset]
  })

  revalidateAfterAssetMutation()
  await captureServer(user.id, 'asset_created', { asset_type: 'pet', group_id: group.id })
  return { id: created.id }
})

export const editPet = action(async (input: EditPetInput): Promise<void> => {
  'use server'
  const validated = validatePetInput(input)
  const { group } = await requireViewerGroup()

  await db.transaction(async (tx) => {
    const updated = await tx
      .update(assets)
      .set({ name: validated.name, notes: validated.notes })
      .where(and(
        writableAsset(input.id, group.id),
        eq(assets.type, 'pet'),
      ))
      .returning({ id: assets.id })
    if (updated.length === 0) throw actionError('aibutsu_not_found')

    await tx
      .insert(petDetails)
      .values({
        assetId: input.id,
        species: validated.species,
        breed: validated.breed,
        sex: validated.sex,
        birthDate: validated.birthDate,
        adoptedDate: validated.adoptedDate,
        purchaseCost: validated.purchaseCost,
        weightG: validated.weightG,
        chipNo: validated.chipNo,
        vet: validated.vet,
      })
      .onConflictDoUpdate({
        target: petDetails.assetId,
        set: {
          species: validated.species,
          breed: validated.breed,
          sex: validated.sex,
          birthDate: validated.birthDate,
          adoptedDate: validated.adoptedDate,
          purchaseCost: validated.purchaseCost,
          weightG: validated.weightG,
          chipNo: validated.chipNo,
          vet: validated.vet,
        },
      })
  })

  revalidateAfterAssetMutation(input.id)
})

// ── Plant ──────────────────────────────────────────────────────────────────

export interface CreatePlantInput {
  name: string
  species?: string | null
  location?: string | null
  sproutedAt?: string | null
  cost?: number | null
  waterEvery?: number | null
  notes?: string | null
}

export interface EditPlantInput extends CreatePlantInput {
  id: string
}

export const createPlant = action(async (input: CreatePlantInput): Promise<{ id: string }> => {
  'use server'
  const validated = validatePlantInput(input)
  const { user, group } = await requireViewerGroup()

  const [created] = await db.transaction(async (tx) => {
    const [asset] = await tx
      .insert(assets)
      .values({ groupId: group.id, type: 'plant', name: validated.name, notes: validated.notes })
      .returning({ id: assets.id })
    await tx.insert(plantDetails).values({
      assetId: asset.id,
      species: validated.species,
      location: validated.location,
      sproutedAt: validated.sproutedAt,
      cost: validated.cost,
      waterEvery: validated.waterEvery,
    })
    return [asset]
  })

  revalidateAfterAssetMutation()
  await captureServer(user.id, 'asset_created', { asset_type: 'plant', group_id: group.id })
  return { id: created.id }
})

export const editPlant = action(async (input: EditPlantInput): Promise<void> => {
  'use server'
  const validated = validatePlantInput(input)
  const { group } = await requireViewerGroup()

  await db.transaction(async (tx) => {
    const updated = await tx
      .update(assets)
      .set({ name: validated.name, notes: validated.notes })
      .where(and(
        writableAsset(input.id, group.id),
        eq(assets.type, 'plant'),
      ))
      .returning({ id: assets.id })
    if (updated.length === 0) throw actionError('aibutsu_not_found')

    await tx
      .insert(plantDetails)
      .values({
        assetId: input.id,
        species: validated.species,
        location: validated.location,
        sproutedAt: validated.sproutedAt,
        cost: validated.cost,
        waterEvery: validated.waterEvery,
      })
      .onConflictDoUpdate({
        target: plantDetails.assetId,
        set: {
          species: validated.species,
          location: validated.location,
          sproutedAt: validated.sproutedAt,
          cost: validated.cost,
          waterEvery: validated.waterEvery,
        },
      })
  })

  revalidateAfterAssetMutation(input.id)
})
