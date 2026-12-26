// 由 A3 母版產生原生殼的圖示（#2006）。改了 scripts/native/art/ 之後依序重跑：
//
//   node scripts/native/build-native-icons.mjs
//   python3 scripts/build-native-splash.py     # 讀上一步產生的 lantern-a3.png
//
// art/ 是 #1658 A3 交付的原檔 app-icon-1024.{svg,png}（滿版樺色底）；透明提燈
// 直接用網頁那一份 public/brand/futari-lantern.svg。Android adaptive 的背景是手寫向量
// `res/drawable/ic_launcher_background.xml`，色值要跟 app-icon-1024.svg 的漸層一致。
//
// sharp 來自 Next 的依賴（librsvg），不另外安裝。

import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const art = join(repo, 'scripts/native/art')
const icon = join(art, 'app-icon-1024.png')
const res = join(repo, 'android/app/src/main/res')

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }

// 透明提燈母版（8×，960×1152），Splash 與 adaptive 前景都從這張取。
const lantern = join(art, 'lantern-a3.png')
await sharp(join(repo, 'public/brand/futari-lantern.svg'), { density: 72 * 8 }).png().toFile(lantern)
const mark = await sharp(lantern).trim().png().toBuffer()

/** 透明方形畫布，置中放一盞指定高度的提燈。 */
async function foreground(canvas, height) {
  const input = await sharp(mark).resize({ height }).toBuffer()
  return sharp({
    create: { width: canvas, height: canvas, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  }).composite([{ input, gravity: 'centre' }])
}

/** API 26 以下的舊式圖示：48dp 畫布上的滿版母版，裁成圓角方或圓。 */
async function legacy(canvas, shapeDp, radiusRatio) {
  const side = Math.round((canvas * shapeDp) / 48)
  const mask = Buffer.from(
    `<svg width="${side}" height="${side}"><rect width="${side}" height="${side}" rx="${side * radiusRatio}"/></svg>`,
  )
  const tile = await sharp(icon)
    .resize(side, side)
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer()
  return sharp({
    create: { width: canvas, height: canvas, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  }).composite([{ input: tile, gravity: 'centre' }])
}

for (const [bucket, density] of Object.entries(DENSITIES)) {
  const dir = join(res, `mipmap-${bucket}`)
  // adaptive 前景：108dp 畫布，提燈高 57dp。外接圓半徑約 29.5dp，在 66dp
  // 安全區（半徑 33dp）內，任何 launcher 遮罩都不會裁到。
  const fg = await foreground(Math.round(108 * density), Math.round(57 * density))
  await fg.png().toFile(join(dir, 'ic_launcher_foreground.png'))
  const px = Math.round(48 * density)
  await (await legacy(px, 40, 0.18)).png().toFile(join(dir, 'ic_launcher.png'))
  await (await legacy(px, 44, 0.5)).png().toFile(join(dir, 'ic_launcher_round.png'))
}

// iOS AppIcon 與 Play 商店圖示：滿版、不透明，遮罩由平台套。
await sharp(icon)
  .removeAlpha()
  .png()
  .toFile(join(repo, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'))
await sharp(icon)
  .resize(512, 512)
  .removeAlpha()
  .png()
  .toFile(join(repo, 'docs/store-assets/icons/play-icon-512.png'))

console.log('[native-icons] done')
