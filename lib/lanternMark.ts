/**
 * Futari lantern (提燈) — shape data only, no React.
 *
 * Single source for every renderer that draws the mark by hand:
 * `components/FutariMark.tsx` (React) and `scripts/build-native-offline-page.ts`
 * (#1423). Since #2006 the native-shell page draws the A3 lantern below; this line
 * art is left on the web offline page (`offline-basic.html`). The offline page used
 * to carry its own hand-written SVG and kept the old desk lamp for two weeks
 * after the 2026-09-16 logo unification. Failure mode: nothing errors, the
 * offline screen just shows a different logo.
 *
 * Attribute names are React-style camelCase; the HTML generator kebab-cases them.
 * `ink` / `accent` are role placeholders that each renderer resolves to a colour.
 */
export type LanternColor = 'ink' | 'accent'

export interface LanternPart {
  tag: 'path' | 'rect'
  /** Presentation attributes except fill/stroke colours. */
  attrs: Record<string, string>
  fill: LanternColor | 'none'
  stroke?: LanternColor
}

export const LANTERN_VIEWBOX = '0 0 32 32'
export const LANTERN_GROUP_TRANSFORM = 'translate(16 16.4)'

export const LANTERN_PARTS: readonly LanternPart[] = [
  { tag: 'path', attrs: { d: 'M -3.5 -8.4 A 3.5 3.5 0 0 1 3.5 -8.4', strokeWidth: '2.2', strokeLinecap: 'round' }, fill: 'none', stroke: 'ink' },
  { tag: 'rect', attrs: { x: '-5.676', y: '-8.5', width: '11.352', height: '2.75', rx: '1.21' }, fill: 'ink' },
  { tag: 'path', attrs: { d: 'M -6.6 -6.4 L 6.6 -6.4 L 5.7 6.4 L -5.7 6.4 Z', strokeWidth: '2.2', strokeLinejoin: 'round' }, fill: 'none', stroke: 'ink' },
  { tag: 'rect', attrs: { x: '-7.128', y: '6.07', width: '14.256', height: '2.97', rx: '1.21' }, fill: 'ink' },
  { tag: 'path', attrs: { d: 'M 0 -4.62 C 1.995 -2.415, 2.625 -0.63, 2.625 0.945 C 2.625 2.94, 1.418 4.2, 0 4.2 C -1.418 4.2, -2.625 2.94, -2.625 0.945 C -2.625 -0.63, -1.995 -2.415, 0 -4.62 Z' }, fill: 'accent' },
]

/**
 * A3 紙提燈（#1658），目前只有原生殼的離線頁在用（#2006）；上面的線稿版本只剩
 * web 版離線頁在用。內容抄自 `public/brand/futari-lantern.svg`，拿掉深色吊線描邊
 * （離線頁固定淺色，留著會在深色模式裝置上出現光暈）。
 * `__tests__/nativeOfflinePage.test.ts` 比對兩者的形狀。
 */
export const LANTERN_A3_VIEWBOX = '0 0 120 144'

const A3_BODY = 'M46 23Q31 25 25 35C20 43 20 56 20 72V90C20 107 22 117 30 124Q37 130 46 131H74Q83 130 90 124C98 117 100 107 100 90V72C100 56 100 43 95 35Q89 25 74 23Z'
const A3_RIBS = 'M0 26.52 Q60 31.61 120 26.52 M0 29.57 Q60 34.59 120 29.57 M0 32.63 Q60 37.56 120 32.63 M0 35.67 Q60 40.53 120 35.67 M0 38.72 Q60 43.51 120 38.72 M0 41.77 Q60 46.48 120 41.77 M0 44.82 Q60 49.45 120 44.82 M0 47.87 Q60 52.43 120 47.87 M0 50.92 Q60 55.40 120 50.92 M0 53.97 Q60 58.38 120 53.97 M0 57.02 Q60 61.35 120 57.02 M0 60.07 Q60 64.32 120 60.07 M0 63.12 Q60 67.30 120 63.12 M0 66.17 Q60 70.27 120 66.17 M0 69.22 Q60 73.24 120 69.22 M0 72.27 Q60 76.22 120 72.27 M0 75.32 Q60 79.19 120 75.32 M0 78.37 Q60 82.18 120 78.37 M0 81.42 Q60 85.31 120 81.42 M0 84.47 Q60 88.44 120 84.47 M0 87.52 Q60 91.56 120 87.52 M0 90.57 Q60 94.69 120 90.57 M0 93.62 Q60 97.82 120 93.62 M0 96.67 Q60 100.94 120 96.67 M0 99.72 Q60 104.07 120 99.72 M0 102.77 Q60 107.19 120 102.77 M0 105.82 Q60 110.32 120 105.82 M0 108.87 Q60 113.45 120 108.87 M0 111.92 Q60 116.57 120 111.92 M0 114.97 Q60 119.70 120 114.97 M0 118.02 Q60 122.83 120 118.02 M0 121.07 Q60 125.95 120 121.07 M0 124.12 Q60 129.08 120 124.12 M0 127.17 Q60 132.20 120 127.17'

export const LANTERN_A3_ART = `<defs>
<linearGradient id="futari-a3-lantern-paper" x2="1" y2="0">
<stop offset="0" stop-color="#b57d45"/><stop offset="0.16" stop-color="#ffe3a2"/><stop offset="0.48" stop-color="#fff6dd"/><stop offset="0.73" stop-color="#ffe7b2"/><stop offset="1" stop-color="#a96a38"/>
</linearGradient>
<radialGradient id="futari-a3-lantern-glow" cx=".49" cy=".48" r=".61" gradientTransform="matrix(1 0 0 1.15 0 -.07)">
<stop stop-color="#fff6de" stop-opacity=".82"/><stop offset=".53" stop-color="#fff6de" stop-opacity=".32"/><stop offset="1" stop-color="#fff6de" stop-opacity="0"/>
</radialGradient>
<linearGradient id="futari-a3-lantern-ends" x2="0" y2="1">
<stop stop-color="#9c623b" stop-opacity=".4"/><stop offset=".16" stop-color="#9c623b" stop-opacity="0"/>
<stop offset=".77" stop-color="#9c623b" stop-opacity="0"/><stop offset="1" stop-color="#9c623b" stop-opacity=".43"/>
</linearGradient>
<linearGradient id="futari-a3-lantern-lacquer" x2="0" y2="1"><stop stop-color="#3d312d"/><stop offset=".58" stop-color="#211918"/><stop offset="1" stop-color="#151212"/></linearGradient>
<clipPath id="futari-a3-lantern-body"><path d="${A3_BODY}"/></clipPath>
<pattern id="futari-a3-lantern-fibers" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="scale(.31)"><path d="M3 7l15 -3m10 21l16 -5m-40 13l10 -1m25 11l15 -4m-33 7l7 -2m18 -35l8 -3M8 53l13 -3" fill="none" stroke="currentColor" stroke-width=".65" opacity=".25"/></pattern>
</defs>
<path d="M60 5V20" fill="none" stroke="#2d221e" stroke-width="1.55" stroke-linecap="round"/>
<g clip-path="url(#futari-a3-lantern-body)">
<path d="${A3_BODY}" fill="url(#futari-a3-lantern-paper)"/>
<path d="${A3_BODY}" fill="url(#futari-a3-lantern-glow)"/>
<path d="${A3_BODY}" fill="url(#futari-a3-lantern-ends)"/>
<path d="${A3_BODY}" fill="url(#futari-a3-lantern-fibers)" color="#763f26" opacity=".75"/>
<path d="${A3_RIBS}" transform="translate(0 .85)" fill="none" stroke="#fff2d8" stroke-width=".6" opacity=".31"/>
<path d="${A3_RIBS}" fill="none" stroke="#763f26" stroke-width=".57" opacity=".51"/>
<path d="M24 2L36 14L24 26L18 20L24 14L27 17L30 14L24 8L10 22L17 29L13 33L2 22ZM35 15L46 26L24 48L12 36L24 24L30 30L24 36L21 33L18 36L24 42L38 26L31 19Z" transform="translate(36 53)" fill="#8a3623" fill-rule="evenodd"/>
<path d="${A3_BODY}" fill="none" stroke="#9c623b" stroke-width="1.5" opacity=".75"/>
</g>
<g transform="translate(43 18)">
<path d="M0 2Q0 0 17 0T34 2V5Q34 7 17 7T0 5Z" fill="url(#futari-a3-lantern-lacquer)" stroke="#231b1a" stroke-width=".75"/>
<path d="M3 2.5Q17 4.5 31 2.5" fill="none" stroke="#6b5248" stroke-width=".6" opacity=".73"/>
</g>
<g transform="translate(43 129)">
<path d="M0 2Q0 0 17 0T34 2V6Q34 8 17 8T0 6Z" fill="url(#futari-a3-lantern-lacquer)" stroke="#231b1a" stroke-width=".75"/>
<path d="M3 2.5Q17 4.5 31 2.5" fill="none" stroke="#6b5248" stroke-width=".6" opacity=".73"/>
</g>`
