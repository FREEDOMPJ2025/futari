/**
 * Futari brand mark — A3 warm-white long lantern with the interlocked square
 * knot (#1658 final, #1994 rollout). Every in-app `<FutariMark>` renders this.
 *
 * Why `<img>` and not inline SVG: the artwork carries its own gradients and ids,
 * and the cord stroke follows `prefers-color-scheme` inside the file (see
 * `design/` hand-off README: transparent on light, #AD7858 on dark). An `<img>`
 * gives each use its own id scope, so several marks on one page cannot collide.
 * Failure mode if someone inlines it twice: nothing errors, the second copy
 * silently borrows the first copy's gradients.
 *
 * Two files: `futari-lantern-nav.svg` (viewBox trimmed to the body, for small
 * sizes) and `futari-lantern.svg` (full canvas, for large display use).
 *
 * Tone: the default is the explicit
 * `light` fragment (`#futari-a3-lantern-cord-light` etc.). Without it the file
 * follows the OS colour scheme. PageFutariLantern matches the page theme,
 * including an explicit preference that differs from the OS.
 *
 * The old outline lantern (`components/FutariMark.tsx` + `lib/lanternMark.ts`)
 * stays because the web offline page (`offline-basic.html`) is still generated
 * from the path data; the native-shell page moved to A3 in #2006.
 */
interface Props {
  /** Height of the square box the lantern is contained in, in CSS px. */
  size?: number
  className?: string
  /** Which tone of the artwork to show; see the Tone note above. */
  tone?: 'light' | 'dark'
}

const NAV_MAX_SIZE = 40

export function FutariLantern({ size = 32, className, tone = 'light' }: Props) {
  const src =
    size <= NAV_MAX_SIZE
      ? `/brand/futari-lantern-nav.svg#futari-a3-nav-cord-${tone}`
      : `/brand/futari-lantern.svg#futari-a3-lantern-cord-${tone}`
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG; next/image would rasterise it
    <img
      src={src}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      className={className ? `object-contain ${className}` : 'object-contain'}
    />
  )
}

/** Decorative mark that follows the page palette. The caller sizes its square box. */
export function PageFutariLantern({
  size,
  className,
}: Pick<Props, 'size'> & { className: string }) {
  return (
    <span aria-hidden="true" className={`page-lantern grid grid-cols-1 grid-rows-1 place-items-center ${className}`}>
      <FutariLantern size={size} tone="light" className="page-lantern-light size-full" />
      <FutariLantern size={size} tone="dark" className="page-lantern-dark size-full" />
    </span>
  )
}
