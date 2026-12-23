# Futari 2.0 A3 工程交付

Ray 於 2026-12-24 核准 v3 A3。暖白長筒和紙提燈使用相扣方結，未登入首頁使用方案 A。視覺與色值取自 `futari-1658-chochin-logo-hero-v3.html` 的 A3 狀態。[#1658 定案](https://github.com/FREEDOMPJ2025/futari/issues/1658#issuecomment-7999599396)

## 素材與使用位置

| 檔案 | 尺寸 | 用途 |
| --- | --- | --- |
| [lantern.svg](lantern.svg) | viewBox 120 × 144 | 透明提燈母版。Hero 大燈桌機 340 × 408，手機 204 × 245，等比置中。桌機與手機共用這個檔案。 |
| [hero-nav-lantern.svg](hero-nav-lantern.svg) | viewBox 96 × 144 | 未登入首頁左上小燈。以 contain 放入桌機 28 × 39、手機 25 × 34 的框，右隔 8 px 排 `Futari`。保留 v3 頁首字級，桌機 34、手機 29 px，粗體 Georgia／serif，行高 .9，字距 −.075 em。 |
| [wordmark.svg](wordmark.svg) | 295 × 96 | 品牌素材中的圖文橫式標誌。維持比例並保留畫布留白，原型展示為 258 px 寬。文字已按原型 Georgia Bold 的字距轉成路徑。 |
| [hero-grain.svg](hero-grain.svg) | 56 × 56 | Hero 視覺區底層重複平鋪，左上起算，置於光暈與帳頁後方。檔案已含原型的合成透明度 .14。 |
| [app-icon-1024.svg](app-icon-1024.svg) · [app-icon-1024.png](app-icon-1024.png) | 1024 × 1024 | 正式 App Icon 向量母版與 RGB 交件，滿版、不透明。PNG 可作 iOS `AppIcon-512@2x.png` 的來源。PWA 一般圖可由向量母版匯出 192／512 px，Android adaptive 與 PWA maskable 另按各實作票驗安全區。 |
| [apple-touch-icon-180.png](apple-touch-icon-180.png) | 180 × 180 | 原型母版直接以 180 px 光柵化，供 `public/icons/apple-touch-icon.png`。保留滿版底，由平台套遮罩。 |
| [icon-60.svg](icon-60.svg) | 60 × 60 | 有角丸底的 60 px 網頁縮圖，保留完整方結與簡化竹骨。也是 ICO 48 px 的來源。 |
| [icon-32.svg](icon-32.svg) | 32 × 32 | 有角丸底的 32 px 網頁縮圖，使用簡化菱形方結與更疏竹骨。也是 ICO 32 px 的來源。 |
| [favicon-16.svg](favicon-16.svg) · [favicon.ico](favicon.ico) | SVG 16 × 16，ICO 含 16／32／48 px | SVG 用於 `public/favicon.svg`，ICO 用於瀏覽器 fallback，套用時同步檢查 `public/favicon.ico` 與 `app/favicon.ico`。16 px 採像素化提燈與簡化菱形。 |

60／32 px 使用樺色漸層底，16 px 使用樺色純色底。各尺寸在明暗桌布共用同一檔，皆保留透明角。1024／180 PNG 皆為 RGB，四角是實底。提燈、紙紋與字標底透明。SVG 可獨立開啟，素材內無外部字型、圖片或腳本。

一般用 `<img>` 或 CSS 背景載入，每次使用各自解析 SVG 內部 ID。同頁若 inline 多個不同素材，保留原 ID。若重複 inline 同檔，每個實例替 `id`、`url(#…)` 和對應的 SVG 樣式 ID selector 加同一個實例前綴。

品牌與 Hero 的 SVG 未指定色調時跟隨 `prefers-color-scheme`。頁面若有顯式淺深主題，將表內對應字尾加到 URL，`{tone}` 換成 `light` 或 `dark`。若 inline，直接設表內 CSS 自訂屬性。這同時處理深色吊線描邊、紙紋與字標前景色。

| 素材 | URL 字尾 | inline 屬性 | 淺／深 |
| --- | --- | --- | --- |
| 提燈母版 | `#futari-a3-lantern-cord-{tone}` | `--futari-a3-lantern-cord` | transparent／#AD7858 |
| 頁首提燈 | `#futari-a3-nav-cord-{tone}` | `--futari-a3-nav-cord` | transparent／#AD7858 |
| 紙紋 | `#futari-a3-grain-ink-{tone}` | `--futari-a3-grain-ink` | #9C6248／#D48765 |
| 橫式字標 | `#futari-a3-wordmark-ink-{tone}` | `--futari-a3-wordmark-ink` | #8A3A26／#FFBE9A |

## 樺色 Hero tokens

以下色值只套用未登入 Hero。樺色暖紅褐（約 35°）用於標題強調與主動作，固定的中央方結使用 `#8A3623`。

| 用途 | 淺色 | 深色 |
| --- | --- | --- |
| 頁底 `ground`／帳頁 `paper` | #F7EEE2／#FFF7EB | #251813／#3B271E |
| 主文 `text`／次文 `sub`／強調 `brand` | #33221B／#674D3F／#8B3E28 | #FFF0DD／#DDBDAB／#FFBE9A |
| 開帳 `cta`／`on`（含箭頭） | #903E29／#FFF8ED | #F4AE87／#2D1B13 |
| 登入底／字／框 | ground／text／#9C6248 | ground／text／#D48765 |
| 光暈 `glow`／`field` | #DDA65B／#ECD2BD | #A34C26／#41251C |
| 帳頁線／紙邊／疊影 | #D2AD93／#F0DDC8／#CA9C7D | #76523E／#4E3326／#1C100C |
| 頁首分隔線 | rgba(128,59,41,.22) | rgba(255,193,150,.26) |

開帳、登入在 v3 的 hover 與 active 沿用原色，兩者角半徑 4 px。開帳高 ≥52、左右內距 20、箭頭 20 × 20、字箭間距 20、字重 760。登入最小 72 × 44、左右內距 14、字重 650。鍵盤焦點沿用 v3 的 3 px 外框與 4 px 偏距，實作改用同主題 `brand` 作外框，與頁底有 6.49:1／10.74:1。載入、停用或錯誤由對應正式流程沿用現有元件及訊息規則，v3 僅定義入口展示。

## Hero 排版

兩種色調共用佈局。Hero 主標使用 `"Songti TC", "Noto Serif CJK TC", "PMingLiU", serif`、字重 700、字距 .025 em，強調句另成一行。副文與入口使用 `system-ui, "PingFang TC", "Microsoft JhengHei", sans-serif`。帳頁標題 23 px／1.25／700，付款列 14 px，次註與「示意帳目」12 px／650，帳差數字 Georgia 30 px／1／700，金額維持齊行且不拆行。

| 位置 | 桌機 1280 CSS px | 手機 390 CSS px |
| --- | --- | --- |
| 頁首 | 高 78、左右內收 58。品牌左，登入固定右端。 | 高 62、左右內收 20。品牌左，登入仍在右端。 |
| 主要區 | 42%／58% 兩欄垂直置中，高至少 566，內距上 18／左右 58／下 36，文案欄另左移入 22。 | 頁首後以文案 → 開帳 → 提燈 → 帳頁 → 示意標示直排。內距上 26／左右 20／下 21。 |
| 標題與副文 | 標題 63 px／1.17；副文 17 px，外距上 19／下 24。 | 標題 38 px／1.18；副文 14 px，外距上 12／下 16。 |
| 視覺區與提燈 | 視覺區高 510。以視覺區左上為原點，燈左 −24、上 35；光暈左 28、上 25，為 460 × 460。 | 視覺區在文案後 5 px，先為大燈保留 248 px。大燈水平置中、上 2，光暈水平置中、上 5，為 294 × 246。 |
| 帳頁 | 寬 365，疊在燈右下，左 269、上 231；內距 18／22／17，帳頁右側標示距視覺區右 40、上 486。 | 燈後帳頁隨流，寬 350；內距 13／14／12，帳頁下 15 px 右對齊示意標示。 |

光暈用 `radial-gradient(circle closest-side, glow, field 62%, transparent 100%)`，透明度 .76。燈影 `0 12px 17px #2D110E50`；帳頁使用 1 px 紙頁線、4 px 圓角及 3 px 雙線表頭，疊層影為 `3px 5px 0 paper-edge, 6px 9px 0 shadow, 0 25px 36px #29161028`。帳頁放兩筆付款與一筆帳差，示例文字和金額維持 HTML，配合正式文案及語系重排。窄版用實際寬度排版，開帳與登入保持 44 px 以上觸控區。

## 介接與驗收

- 開帳是文案下的主入口，接未登入者的建帳流程。登入是頁首次入口，使用既有 locale-aware `/sign-in`。目前 `LandingPrimaryCta` 會按平台或 session 解析目的地，正式接線票須確認新入口的目的地及登入後銜接。原型的兩個 dialog 只用來試走入口。
- 原型標題「兩個人一起記，誰先付不用算」、副文與「立即開帳／登入」供對照定位。顯示文字、輔助名稱、示例帳目與四語版本依 #1658 的首頁文案審閱結果套用。
- Logo 的可及名稱只讀一次 `Futari`。與文字並列的小燈、Hero 大燈、光暈、紙紋、箭頭及示例頭像均為裝飾。示例帳頁用有名稱的區塊和可讀交易列，金額的含義同時由文字交代。
- 以 Tab 依可見順序先到登入再到開帳，焦點可見、未被裁切，且能用鍵盤啟動。正文及按鈕字至少 4.5:1，必要框線、焦點與控件圖形至少 3:1。按原型純色計算，開帳字 6.85:1／8.81:1，登入框對頁底 4.30:1／6.12:1，帳頁次文 7.29:1／7.99:1。

Chromium 159 以原型 A3 和替入交付 SVG 的 Hero 逐一比對。1280 與 390 px 各驗淺深兩色，畫面無橫向溢出，登入 72 × 44、開帳 140 × 52，兩入口均在首屏。原型的開帳預覽可用鍵盤開啟，Escape 後回到開帳按鈕。兩種桌布上 60／32／16 px 的圖示畫面與原型逐像素相同。橫式字標的路徑保持原型字形、基線與留白，文字邊緣有向量描繪差異。八個 SVG 均可獨立載入，已檢查透明度、同頁 ID 與內部引用，並確認顯式淺深色可覆蓋系統色調。Chromium 可解碼兩個 PNG 與 ICO，另逐幀確認 ICO 內含 16／32／48 px。

正式站接線、四語文案、跨瀏覽器、iOS／Android 實機、原生遮罩與 PWA maskable 留給對應實作驗收。本次範圍是品牌與未登入首頁的設計素材及規格。
