/**
 * Futari wordmark — A3 lantern + "Futari" lockup (#1994). The text is already
 * converted to paths inside the SVG, so no font loads. Decorative on its own:
 * the caller's link or heading supplies the accessible name "Futari".
 *
 * `tone` picks the ink via the SVG's URL fragment (`#futari-a3-wordmark-ink-…`).
 * Default `light` because `main` has no dark theme yet; without a fragment the
 * file follows the OS scheme and a dark-mode phone would render pale ink on a
 * light page. See the Tone note in `FutariLantern.tsx`.
 */
interface Props {
  /** Rendered width in CSS px; height keeps the 295 × 96 canvas ratio. */
  width?: number
  className?: string
  tone?: 'light' | 'dark'
}

export function FutariWordmark({ width = 240, className, tone = 'light' }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG; next/image would rasterise it
    <img
      src={`/brand/futari-wordmark.svg#futari-a3-wordmark-ink-${tone}`}
      width={width}
      height={Math.round((width * 96) / 295)}
      alt=""
      aria-hidden="true"
      className={className}
    />
  )
}
