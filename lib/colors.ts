/**
 * Color token primitives shared by category / income / asset palettes.
 *
 * Issue #149 — every category & asset type now declares a single primary
 * `color`. The lighter `tint` used for chip backgrounds is derived from it
 * via `lightenHex()` so the chip a user sees in a feed and the donut slice
 * they see on the same screen are guaranteed to be in the same hue family.
 */

const HEX_RE = /^#([0-9a-fA-F]{6})$/

/**
 * Mix a hex color with white. `amount` is the share of the original color
 * (0 = pure white, 1 = original color). Defaults to 0.35 which lands close
 * to the previously hand-picked `tint` values while bumping saturation just
 * enough that the chip reads as the same hue as its donut slice.
 *
 * Throws on malformed input so palette typos fail at module-init rather
 * than render time.
 */
export function lightenHex(hex: string, amount = 0.35): string {
  const m = HEX_RE.exec(hex)
  if (!m) throw new Error(`lightenHex: expected #RRGGBB, got ${hex}`)
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 0xff
  const g = (n >> 8) & 0xff
  const b = n & 0xff
  const mix = (c: number) => Math.round(c * amount + 255 * (1 - amount))
  const toHex = (v: number) => v.toString(16).padStart(2, '0')
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`
}

/**
 * Category / income-category colours are CSS variables, not hex (#1660): the
 * palette has a light and a dark value (`--cat-N` in app/globals.css), so a
 * hex baked into TypeScript would stay light on a dark screen. `tint` is the
 * hue mixed with the surface (pale in light, deep in dark), `ink` is the
 * chip text variant.
 */
export const CATEGORY_HUE_COUNT = 10

export function categoryHue(n: number): { color: string; tint: string; ink: string } {
  if (!Number.isInteger(n) || n < 1 || n > CATEGORY_HUE_COUNT) {
    throw new Error(`categoryHue: expected 1..${CATEGORY_HUE_COUNT}, got ${n}`)
  }
  return {
    color: `var(--cat-${n})`,
    tint: `color-mix(in srgb, var(--cat-${n}) 35%, var(--surface))`,
    ink: `var(--cat-${n}-ink)`,
  }
}

/** `color` at `percent`% opacity over transparent, for borders / glows. A hex
 *  alpha suffix (`${color}30`) does not work on a CSS variable. */
export function withAlpha(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`
}
