'use server'

import { db } from '@/lib/db/client'
import { assets, insuranceDetails } from '@/lib/db/schema'
import { validateInsuranceInput } from '@/lib/validators'
import { eq, and } from 'drizzle-orm'
import { requireViewerGroup } from '@/lib/auth/viewer'
import { writableAsset } from '@/lib/auth/asset'
import { revalidateAfterAssetMutation } from '@/lib/revalidate'
import { canAccessGuardian } from '@/lib/guardian'
import { captureServer } from '@/lib/analytics/server'
import { action, actionError } from '@/lib/action-errors'

function assertPolicyHolderInGroup(
  userId: string,
  group: { memberA: string; memberB: string | null },
): void {
  if (userId !== group.memberA && userId !== group.memberB) {
    throw actionError('policyholder_not_member')
  }
}

// #237 — 被保人 can be a group member (自己 / 對方). Mirrors the policy holder
// guard. Distinct error message so the user can tell which field is wrong if
// both happen to be misconfigured at once.
function assertInsuredUserInGroup(
  userId: string,
  group: { memberA: string; memberB: string | null },
): void {
  if (userId !== group.memberA && userId !== group.memberB) {
    throw actionError('insured_not_member')
  }
}

// ── Insurance ──────────────────────────────────────────────────────────────

export interface CreateInsuranceInput {
  name: string
  kind?: string | null
  insured?: string | null
  insuredChildId?: string | null
  insuredUserId?: string | null
  policyHolderUserId?: string | null
  insurer?: string | null
  policyNo?: string | null
  annualPremium?: number | null
  sumInsured?: number | null
  payCycle?: string | null
  startsAt?: string | null
  endsAt?: string | null
  termYears?: number | null
  vehicleId?: string | null
  expectedMaturityAmount?: number | null
  accountValue?: number | null
  /** #1600 — policy currency; create defaults to the ledger's, edit keeps the stored one when omitted. */
  currency?: string | null
  reminderDaysBefore?: number | null
  notes?: string | null
}

export interface EditInsuranceInput extends CreateInsuranceInput {
  id: string
}

/**
 * #167 — verifies that `insured_child_id` points at a non-deleted Child 愛物
 * belonging to the viewer's group. Mirrors the vehicleId guard pattern.
 *
 * #1442 — a frozen copy is rejected unless it is `keepFrozenId`, the value
 * editInsurance read from the policy's own stored row (never the client's).
 */
async function assertInsuredChildInGroup(
  childId: string,
  groupId: string,
  keepFrozenId: string | null = null,
): Promise<void> {
  const [child] = await db
    .select({ id: assets.id, type: assets.type })
    .from(assets)
    .where(writableAsset(childId, groupId, { keepFrozenId }))
    .limit(1)
  if (!child || child.type !== 'child') {
    throw actionError('insured_child_invalid')
  }
}

/**
 * Optional vehicle link on an insurance policy: a non-deleted car in the
 * viewer's group. Same `keepFrozenId` exemption as assertInsuredChildInGroup.
 */
async function assertVehicleInGroup(
  vehicleId: string,
  groupId: string,
  keepFrozenId: string | null = null,
): Promise<void> {
  const [vehicle] = await db
    .select({ id: assets.id, type: assets.type })
    .from(assets)
    .where(writableAsset(vehicleId, groupId, { keepFrozenId }))
    .limit(1)
  if (!vehicle || vehicle.type !== 'car') {
    throw actionError('linked_vehicle_invalid')
  }
}

/**
 * #167 + #237 — collapse the three insured-source inputs into the canonical
 * shape stored in `insuranceDetails`. Precedence: child > member > text. The
 * losers are nulled so only one source of truth lives on disk; `insuredType`
 * stays 'user' whenever the source is a member FK or freeform text.
 */
function resolveInsuredFields(v: {
  insuredChildId: string | null
  insuredUserId: string | null
  insured: string | null
}): {
  type: 'child' | 'user'
  childId: string | null
  userId: string | null
  text: string | null
} {
  if (v.insuredChildId) {
    return { type: 'child', childId: v.insuredChildId, userId: null, text: null }
  }
  if (v.insuredUserId) {
    return { type: 'user', childId: null, userId: v.insuredUserId, text: null }
  }
  return { type: 'user', childId: null, userId: null, text: v.insured }
}

export const createInsurance = action(async (input: CreateInsuranceInput): Promise<{ id: string }> => {
  'use server'
  const validated = validateInsuranceInput(input)
  const { user, group } = await requireViewerGroup()

  // #221 — server-side safety net: never let an insurance asset be created
  // when the Guardian beta is off, even if the client surface somehow bypasses
  // the TypePicker gate.
  if (!canAccessGuardian(group)) {
    throw new Error('guardian_disabled')
  }

  if (input.vehicleId) {
    await assertVehicleInGroup(input.vehicleId, group.id)
  }

  if (validated.policyHolderUserId) {
    assertPolicyHolderInGroup(validated.policyHolderUserId, group)
  }

  if (validated.insuredChildId) {
    await assertInsuredChildInGroup(validated.insuredChildId, group.id)
  }
  if (validated.insuredUserId) {
    assertInsuredUserInGroup(validated.insuredUserId, group)
  }

  // #167 + #237 — `insured_type` discriminates between Child 愛物 (FK to
  // assets) and a "user" (group member FK to profiles, or freeform text).
  // The three sources are mutually exclusive — child > member > text — and
  // the losers are nulled so the DB only ever carries one source of truth.
  const insured = resolveInsuredFields(validated)

  const [created] = await db.transaction(async (tx) => {
    const [asset] = await tx
      .insert(assets)
      .values({ groupId: group.id, type: 'insurance', name: validated.name, notes: validated.notes })
      .returning({ id: assets.id })
    await tx.insert(insuranceDetails).values({
      assetId: asset.id,
      insuranceType: validated.kind,
      insured: insured.text,
      insuredChildId: insured.childId,
      insuredUserId: insured.userId,
      policyHolderUserId: validated.policyHolderUserId,
      insurer: validated.insurer,
      policyNumber: validated.policyNo,
      annualPremium: validated.annualPremium,
      sumInsured: validated.sumInsured,
      payCycle: validated.payCycle,
      startsAt: validated.startsAt,
      expiryDate: validated.endsAt,
      termYears: validated.termYears,
      insuredType: insured.type,
      vehicleId: validated.vehicleId,
      expectedMaturityAmount: validated.expectedMaturityAmount,
      accountValue: validated.accountValue,
      currency: validated.currency ?? group.baseCurrency,
      reminderDaysBefore: validated.reminderDaysBefore,
    })
    return [asset]
  })

  revalidateAfterAssetMutation()
  await captureServer(user.id, 'asset_created', { asset_type: 'insurance', group_id: group.id })
  return { id: created.id }
})

export const editInsurance = action(async (input: EditInsuranceInput): Promise<void> => {
  'use server'
  const validated = validateInsuranceInput(input)
  const { group } = await requireViewerGroup()

  // #1442 — the links this policy already has, read from its own stored row
  // in the viewer's group. A frozen copy may be *kept* (leaveGroup re-pointed
  // the link at it), never newly chosen.
  // #1579 — always read: the stored 要保人 decides whether a null holder is
  // allowed below.
  const [stored] = await db
    .select({
      vehicleId: insuranceDetails.vehicleId,
      insuredChildId: insuranceDetails.insuredChildId,
      policyHolderUserId: insuranceDetails.policyHolderUserId,
    })
    .from(insuranceDetails)
    .innerJoin(assets, eq(assets.id, insuranceDetails.assetId))
    .where(and(
      eq(insuranceDetails.assetId, input.id),
      writableAsset(input.id, group.id),
    ))
    .limit(1)

  if (input.vehicleId) {
    await assertVehicleInGroup(input.vehicleId, group.id, stored?.vehicleId ?? null)
  }

  if (validated.policyHolderUserId) {
    assertPolicyHolderInGroup(validated.policyHolderUserId, group)
  } else if (stored?.policyHolderUserId) {
    // #1579 — a policy that has a 要保人 keeps one. Only legacy rows (NULL
    // since before #142) may stay NULL. Without this, any caller sending no
    // holder — e.g. an edit sheet whose stored holder left the ledger — would
    // erase the holder as a side effect of editing another field.
    throw actionError('policyholder_required')
  }

  if (validated.insuredChildId) {
    await assertInsuredChildInGroup(validated.insuredChildId, group.id, stored?.insuredChildId ?? null)
  }
  if (validated.insuredUserId) {
    assertInsuredUserInGroup(validated.insuredUserId, group)
  }

  const insured = resolveInsuredFields(validated)

  await db.transaction(async (tx) => {
    const updated = await tx
      .update(assets)
      .set({ name: validated.name, notes: validated.notes })
      .where(and(
        writableAsset(input.id, group.id),
        eq(assets.type, 'insurance'),
      ))
      .returning({ id: assets.id })
    if (updated.length === 0) throw actionError('aibutsu_not_found')

    await tx
      .insert(insuranceDetails)
      .values({
        assetId: input.id,
        insuranceType: validated.kind,
        insured: insured.text,
        insuredChildId: insured.childId,
        insuredUserId: insured.userId,
        policyHolderUserId: validated.policyHolderUserId,
        insurer: validated.insurer,
        policyNumber: validated.policyNo,
        annualPremium: validated.annualPremium,
        sumInsured: validated.sumInsured,
        payCycle: validated.payCycle,
        startsAt: validated.startsAt,
        expiryDate: validated.endsAt,
        termYears: validated.termYears,
        insuredType: insured.type,
        vehicleId: validated.vehicleId,
        expectedMaturityAmount: validated.expectedMaturityAmount,
        accountValue: validated.accountValue,
        // #1600 — insert branch = no details row yet: caller's currency, else the ledger's.
        currency: validated.currency ?? group.baseCurrency,
        reminderDaysBefore: validated.reminderDaysBefore,
      })
      .onConflictDoUpdate({
        target: insuranceDetails.assetId,
        set: {
          insuranceType: validated.kind,
          insured: insured.text,
          insuredChildId: insured.childId,
          insuredUserId: insured.userId,
          insuredType: insured.type,
          policyHolderUserId: validated.policyHolderUserId,
          insurer: validated.insurer,
          policyNumber: validated.policyNo,
          annualPremium: validated.annualPremium,
          sumInsured: validated.sumInsured,
          payCycle: validated.payCycle,
          startsAt: validated.startsAt,
          expiryDate: validated.endsAt,
          termYears: validated.termYears,
          vehicleId: validated.vehicleId,
          expectedMaturityAmount: validated.expectedMaturityAmount,
          accountValue: validated.accountValue,
          // #1600 — omitted currency leaves the stored one untouched (never NULLs it).
          ...(validated.currency ? { currency: validated.currency } : {}),
          reminderDaysBefore: validated.reminderDaysBefore,
        },
      })
  })

  revalidateAfterAssetMutation(input.id)
})

/**
 * v0.15.0 #127 — Renew a single-year insurance policy.
 *
 * Extends the policy's expiry_date by exactly one year and optionally rotates
 * the policy number (renewal typically issues a fresh number). The starts_at
 * date is kept as-is so the original on-cover date stays intact in history.
 *
 * Only meaningful for term_years = 1 policies but the action does not enforce
 * that — multi-year policies could also use it for an off-spec extension.
 */
export const renewInsurance = action(async (input: {
  id: string
  newPolicyNumber?: string | null
}): Promise<void> => {
  'use server'
  const { group } = await requireViewerGroup()

  const [asset] = await db
    .select({ id: assets.id })
    .from(assets)
    .where(and(
      writableAsset(input.id, group.id),
      eq(assets.type, 'insurance'),
    ))
    .limit(1)
  if (!asset) throw actionError('policy_not_found')

  const [details] = await db
    .select({ expiryDate: insuranceDetails.expiryDate })
    .from(insuranceDetails)
    .where(eq(insuranceDetails.assetId, input.id))
    .limit(1)
  if (!details?.expiryDate) throw actionError('policy_expiry_unset')

  const next = new Date(`${details.expiryDate}T00:00:00`)
  next.setFullYear(next.getFullYear() + 1)
  const nextExpiry = next.toISOString().slice(0, 10)

  const trimmedPolicyNo = input.newPolicyNumber?.trim()
  const setClause: { expiryDate: string; policyNumber?: string } = { expiryDate: nextExpiry }
  if (trimmedPolicyNo) setClause.policyNumber = trimmedPolicyNo

  await db
    .update(insuranceDetails)
    .set(setClause)
    .where(eq(insuranceDetails.assetId, input.id))

  revalidateAfterAssetMutation(input.id)
})

/**
 * v0.15.0 #127 — Mark an insurance policy as lapsed/stopped.
 *
 * Uses the existing soft-delete column on assets so the policy disappears from
 * the list but the row is retained for history. Mirrors softDeleteAsset semantics
 * (1-year pg_cron purge), scoped through the insurance type check so callers
 * can't accidentally lapse a non-insurance asset through this action.
 */
export const lapseInsurance = action(async (input: { id: string }): Promise<void> => {
  'use server'
  const { group } = await requireViewerGroup()

  const result = await db
    .update(assets)
    .set({ deletedAt: new Date() })
    .where(and(
      writableAsset(input.id, group.id),
      eq(assets.type, 'insurance'),
    ))
    .returning({ id: assets.id })
  if (result.length === 0) throw actionError('policy_not_found')

  revalidateAfterAssetMutation(input.id)
})
