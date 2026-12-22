import { createHash } from 'node:crypto'

export const TITLE_FACE_BUDGET_BYTES = 120 * 1024

export function hash8(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 8)
}

export function hashedFileName(stem: string, extension: string, bytes: Buffer): string {
  return `${stem}.${hash8(bytes)}.${extension}`
}

export function buildTitleFontCss(faces: readonly { weight: number, name: string }[]): string {
  return faces.map(({ weight, name }) => `@font-face {
  font-family: "Noto Sans TC Title";
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url("./${name}") format("woff2");
}`).join('\n\n') + '\n'
}

export function isStaleTitleFontFile(name: string, currentNames: ReadonlySet<string>): boolean {
  return !currentNames.has(name) && /^(?:NotoSansTC-(?:800|900)(?:\.[0-9a-f]{8})?\.woff2|title(?:\.[0-9a-f]{8})?\.css)$/.test(name)
}
