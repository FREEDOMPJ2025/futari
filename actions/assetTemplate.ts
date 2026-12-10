'use server'

import { db } from '@/lib/db/client'
import { assets } from '@/lib/db/schema'
import { validateName, validateNotes } from '@/lib/validators'
import { eq, and } from 'drizzle-orm'
import { requireViewerGroup } from '@/lib/auth/viewer'
import { writableAsset } from '@/lib/auth/asset'
import { revalidateAfterAssetMutation } from '@/lib/revalidate'
import { isAssetTemplateKey, validateTemplateFields, type AssetTemplateKey } from '@/lib/assetTemplates'
import { captureServer } from '@/lib/analytics/server'
import { action, actionError } from '@/lib/action-errors'

// ── Template-based assets (#222) ──────────────────────────────────────────────

export interface CreateTemplateAssetInput {
  templateKey: AssetTemplateKey
  name: string
  notes?: string | null
  fields: Record<string, unknown>
}

/**
 * Creates a template-based asset. Always lands on type='item' so legacy
 * queries that filter by `type` (car / house / insurance / etc.) keep their
 * existing semantics; this is the contract that lets old + new coexist.
 *
 * `fields` is validated against the template's declared schema in
 * lib/assetTemplates.ts. Unknown keys are dropped; type errors throw.
 *
 * NOT to be confused with the legacy create paths (createCar / createInsurance
 * / etc.) — those write to the matching *Details subtable and participate in
 * FuelLog / SavingsView / insurance cron. Template-based assets do not.
 */
export const createTemplateAsset = action(async (input: CreateTemplateAssetInput): Promise<{ id: string }> => {
  if (!isAssetTemplateKey(input.templateKey)) {
    throw actionError('template_unknown')
  }
  const name = validateName(input.name, '名稱')
  const notes = validateNotes(input.notes)
  const fields = validateTemplateFields(input.templateKey, input.fields)
  const { user, group } = await requireViewerGroup()

  const [created] = await db
    .insert(assets)
    .values({
      groupId: group.id,
      type: 'item',
      name,
      notes,
      templateKey: input.templateKey,
      templateFields: fields,
    })
    .returning({ id: assets.id })

  revalidateAfterAssetMutation()
  await captureServer(user.id, 'asset_created', { asset_type: 'item', group_id: group.id })
  return { id: created.id }
})

export interface EditTemplateAssetInput extends CreateTemplateAssetInput {
  id: string
}

/**
 * Updates a template-based asset in place. The template can change between
 * the four options (e.g. 一般 → 車輛) — when it does, validation runs against
 * the new template's schema, so stale fields from the old template are
 * silently dropped.
 *
 * Refuses to operate on legacy assets (template_key IS NULL) — those still go
 * through the existing editCar / editChild / etc. paths.
 */
export const editTemplateAsset = action(async (input: EditTemplateAssetInput): Promise<void> => {
  if (!isAssetTemplateKey(input.templateKey)) {
    throw actionError('template_unknown')
  }
  const name = validateName(input.name, '名稱')
  const notes = validateNotes(input.notes)
  const fields = validateTemplateFields(input.templateKey, input.fields)
  const { group } = await requireViewerGroup()

  const updated = await db
    .update(assets)
    .set({
      name,
      notes,
      templateKey: input.templateKey,
      templateFields: fields,
    })
    .where(and(
      writableAsset(input.id, group.id),
      eq(assets.type, 'item'),
    ))
    .returning({ id: assets.id })
  if (updated.length === 0) throw actionError('aibutsu_not_found')

  revalidateAfterAssetMutation(input.id)
})
