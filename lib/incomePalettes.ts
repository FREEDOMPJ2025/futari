export interface IncomePalette {
  name: string
  ink: string
  tint: string
  glow: string
  whisper: string
  sheetBg: string
}

export const INCOME_PALETTES = {
  mint: {
    name: '薄荷',
    ink: 'var(--credit-text)',
    tint: 'var(--saving-soft)',
    glow: 'var(--washi-glow)',
    whisper: 'var(--saving-soft)',
    sheetBg: 'var(--saving-soft)',
  },
  gold:  { name: '淺金', ink: '#8A6E2E', tint: '#F2E8CF', glow: '#F7EBC2', whisper: '#FBF5E5', sheetBg: '#FBF5E5' },
} satisfies Record<string, IncomePalette>

export const DEFAULT_INCOME_PALETTE = INCOME_PALETTES.mint
