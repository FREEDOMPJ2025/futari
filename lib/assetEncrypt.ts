import { encrypt, type AadContext } from '@/lib/crypto'

/**
 * Encrypt a PII trinary value for INSERT.
 *
 * `validateChildInput` returns `undefined` (no change) | `null` (clear) |
 * `string` (set). On INSERT there is no existing row to keep — both `undefined`
 * and `null` map to NULL in the column; only a non-empty string is encrypted.
 */
function encryptForInsert(value: string | null | undefined, ctx: AadContext): string | null {
  if (value === undefined || value === null) return null
  return encrypt(value, ctx)
}

export { encryptForInsert }
