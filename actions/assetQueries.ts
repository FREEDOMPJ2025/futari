'use server'

import { requireViewerGroup } from '@/lib/auth/viewer'
import { listAssetsForGroup, getAssetById } from '@/lib/db/queries/asset'
import type { AssetType } from '@/lib/assets'
import { action } from '@/lib/action-errors'

export interface PickerAsset {
  id: string
  type: AssetType
  name: string
}

export interface CarAsset {
  id: string
  name: string
}

/**
 * Returns all non-deleted car assets for the viewer's group.
 * Used by the insurance form vehicle picker.
 */
export const getCarAssets = action(async (): Promise<CarAsset[]> => {
  const { user, group } = await requireViewerGroup()
  const rows = await listAssetsForGroup(group.id, user.id)
  return rows
    .filter(r => r.type === 'car')
    .map(r => ({ id: r.id, name: r.name }))
})

export interface ChildAsset {
  id: string
  name: string
}

/**
 * #167 — Non-deleted child assets for the viewer's group, used by the
 * insurance form to bind 被保人 to a Child 愛物 (insured_child_id).
 */
export const getChildAssets = action(async (): Promise<ChildAsset[]> => {
  const { user, group } = await requireViewerGroup()
  const rows = await listAssetsForGroup(group.id, user.id)
  return rows
    .filter(r => r.type === 'child')
    .map(r => ({ id: r.id, name: r.name }))
})

/**
 * Lightweight asset list for AssetPickerSheet — name + plate only, excludes
 * deleted assets (new transaction links can never point at zombies).
 */
export const loadAssetsForPicker = action(async (): Promise<PickerAsset[]> => {
  const { user, group } = await requireViewerGroup()
  const rows = await listAssetsForGroup(group.id, user.id)
  return rows.map(r => ({ id: r.id, type: r.type, name: r.name }))
})

export interface LoadedAsset {
  id: string
  name: string
  deletedAt: string | null  // ISO
}

/**
 * Loads a single asset for display (e.g. AddSheet's "關聯資產" row showing
 * "我的 Tesla（已刪除）"). Returns null if not found or wrong group, and for a
 * frozen copy the viewer may not resolve (#1484 — joined the ledger after, or
 * left it before, the freeze).
 */
export const loadAsset = action(async (assetId: string): Promise<LoadedAsset | null> => {
  const { user, group } = await requireViewerGroup()
  const row = await getAssetById(assetId, group.id, user.id)
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
  }
})
