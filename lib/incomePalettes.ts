export interface IncomePalette {
  name: string
  ink: string
  tint: string
  glow: string
  whisper: string
  sheetBg: string
}

// All values are CSS expressions over theme tokens (#1660), so the same palette
// is a pale wash in light and a deep wash in dark. Never put a hex here.
export const INCOME_PALETTES = {
  mint:  { name: '草綠', ink: 'var(--credit-text)', tint: 'color-mix(in srgb, var(--mint) 22%, var(--surface))', glow: 'color-mix(in srgb, var(--mint) 16%, var(--surface))', whisper: 'color-mix(in srgb, var(--mint) 8%, var(--surface))', sheetBg: 'color-mix(in srgb, var(--mint) 6%, var(--surface))' },
  gold:  { name: '芥末', ink: 'var(--warning)', tint: 'color-mix(in srgb, var(--sun) 24%, var(--surface))', glow: 'color-mix(in srgb, var(--sun) 18%, var(--surface))', whisper: 'color-mix(in srgb, var(--sun) 10%, var(--surface))', sheetBg: 'color-mix(in srgb, var(--sun) 10%, var(--surface))' },
  cream: { name: '紙色', ink: 'var(--ink-2)', tint: 'var(--surface-alt)', glow: 'color-mix(in srgb, var(--surface-alt) 70%, var(--surface))', whisper: 'color-mix(in srgb, var(--surface-alt) 40%, var(--surface))', sheetBg: 'color-mix(in srgb, var(--surface-alt) 40%, var(--surface))' },
} satisfies Record<string, IncomePalette>

export const DEFAULT_INCOME_PALETTE = INCOME_PALETTES.mint
