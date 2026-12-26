// #1225 — 產生「殼內離線頁」：`out/offline.html`。
//
// 為什麼要有這個檔
// ----------------
// 原生殼是薄殼，`capacitor.config.ts` 的 `server.url` 指向 prod。沒網路時
// WebView 連第一個 byte 都拿不到，任何 web 端程式碼都不會執行——使用者看到的是
// 系統的 WebView 錯誤頁或一片空白。Capacitor 的 `server.errorPath` 是這個情境
// 唯一的掛勾點：主框架載入失敗時，改載入**殼內**的本地 HTML
// （iOS `capacitor://localhost/<errorPath>`、Android `https://localhost/<errorPath>`，
// 兩邊都由 bundled `public/` 目錄供應，也就是 `webDir` 的複本）。
//
// 為什麼不是手工放一個檔案在 out/
// --------------------------------
// `webDir` 是 `out`，而 `/out/` 有進 .gitignore：`server.url` 架構下沒有 web 產物
// 要打包，`out/` 平常根本不存在。就算把它加進版控，`cap copy` 每次都會
// `remove(nativeDir)` 再整包複製 webDir——所以真正的要求不是「檔案存在一次」，
// 而是「每次 copy 之前它都被重新產生」。因此本檔掛在 Capacitor 的
// `capacitor:copy:before` hook（package.json），`npx cap sync` / `npx cap copy`
// 都會先跑它，iOS 與 Android 兩邊都涵蓋。順帶把 `out/` 建出來，所以乾淨
// checkout 不再需要手動 `mkdir -p out`。
//
// 失效的樣子
// ----------
// 不會有任何紅燈。web 部署照樣全綠、`npm run dev` 正常、Vercel preview 正常，
// 連 `cap sync` 都會成功——只是殼裡少了一個檔案，而那個檔案只有在「沒網路 +
// 冷啟動」時才會被讀。使用者看到的是空白畫面，而且不會產生任何錯誤回報
// （Sentry 也收不到，因為根本沒有 JS 在跑）。所以護欄放在
// `__tests__/nativeOfflinePage.test.ts`，不是放在 build log。
//
// 語言怎麼決定
// ------------
// 這頁沒有 React、沒有 i18n runtime，也讀不到使用者在 app 裡選的語言：錯誤頁的
// origin 是 `capacitor://localhost` / `https://localhost`，跟
// `https://futari.southern-light.dev` 是不同 origin，localStorage / cookie 都看
// 不到。唯一能用的訊號是裝置語系（`navigator.language`）。所以四語全部烤進同一份
// HTML，`<html lang>` 決定顯示哪一份，head 裡的 inline script 在 body 解析前就把
// lang 換掉——不會有先閃一下中文再變日文的狀況。文案來源仍是
// `lib/i18n/locales/*.ts`，四語同步因此由 `tsc` 的 Translations interface 把關。
//
// 自動回到 app（#1672）
// ----------------------
// 殼內有載入看門狗（android FutariWebViewClient / ios FutariBridgeViewController）：
// 網路卡住時約 6 秒就把這頁叫出來。這頁在背景探測網站，通了就自己 `location.replace`
// 回去。探測通了、真正的頁面卻沒回來（部分中斷、5xx）時不能無限彈跳，所以「失敗的
// 自動返回」到 2 次就停下來，只留手動按鈕。規則是純函式，見 scripts/native-offline-logic.ts
// （有單元測試與模擬器）。頁面上的字只來自烤進去的四語區塊，script 只切換
// `<html data-state>`；從不讀 `location.search` / `hash`，唯一的出口是 serverUrl。
//
// 需要 Node ≥ 22.18（原生 TypeScript type stripping）才能直接執行 .ts。
// `.nvmrc` 是 24，CI 用同一份，所以這裡不額外裝 loader。

import { PING_HEADER, PING_VALUE } from '../lib/offline/ping.ts'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { zhTW } from '../lib/i18n/locales/zh-TW.ts'
import { zhCN } from '../lib/i18n/locales/zh-CN.ts'
import { en } from '../lib/i18n/locales/en.ts'
import { ja } from '../lib/i18n/locales/ja.ts'
import {
  LANTERN_GROUP_TRANSFORM,
  LANTERN_PARTS,
  LANTERN_VIEWBOX,
} from '../lib/lanternMark.ts'
import { PAGE_LOGIC_SOURCE } from './native-offline-logic.ts'

/** 必須與 `capacitor.config.ts` 的 `server.errorPath` 一致（測試會比對）。 */
export const OFFLINE_PAGE_FILENAME = 'offline.html'

/** webDir。必須與 `capacitor.config.ts` 的 `webDir` 一致（測試會比對）。 */
export const WEB_DIR = 'out'

/** 必須與 `capacitor.config.ts` 的 `PROD_SERVER_URL` 一致（測試會比對）。
 *  沒辦法直接 import：capacitor.config.ts 由 Capacitor CLI 自己的 loader 載入，
 *  多一條 import 邊就多一個在 `cap sync` 當下才炸的方式。 */
export const PROD_SERVER_URL = 'https://futari.southern-light.dev'

/** 與 capacitor.config.ts 同一條 dev override（#990）：`CAP_SERVER_URL` 有值就
 *  用它，讓指到 localhost / Vercel preview 的殼，重試按鈕也回到同一個地方。 */
export function resolveServerUrl(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string {
  return env.CAP_SERVER_URL?.trim() || PROD_SERVER_URL
}

const COPY = {
  'zh-TW': zhTW.nativeOfflinePage,
  'zh-CN': zhCN.nativeOfflinePage,
  en: en.nativeOfflinePage,
  ja: ja.nativeOfflinePage,
} as const

type OfflineLocale = keyof typeof COPY

/** 靜態預設語系：無法從 navigator.language 對到任何一語時的落點，也是 inline
 *  script 還沒跑（或被擋掉）時 `<html lang>` 的初始值。與 DEFAULT_LOCALE 一致。 */
const FALLBACK_LOCALE: OfflineLocale = 'zh-TW'

/** Android 專用提示（離線瀏覽）。預設關：只有 #1672 驗收 case 9 證明 Android 殼裡
 *  離線瀏覽真的會顯示快取頁，才能打開。翻開這個旗標不需要動 i18n（四語的 key 已在）。 */
export const ANDROID_OFFLINE_HINT_ENABLED = false

const LOCALE_ORDER: readonly OfflineLocale[] = ['zh-TW', 'zh-CN', 'en', 'ja']

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** JSON.stringify 已經處理引號與反斜線；`<` 也要跑掉，否則字串裡若出現 `</script`
 *  會提前關掉 inline script tag。 */
function toJsLiteral(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

/** 每一語一份節點，靠 `<html lang>` + CSS 決定哪一份可見。四份都在 DOM 裡是
 *  刻意的：切換語言不需要 JS 寫入文字，所以不會有閃動。 */
function localizedBlock(
  tag: 'h1' | 'p' | 'span',
  key: 'title' | 'body' | 'retry' | 'status' | 'stalled' | 'offlineBrowsingHint',
  indent: string,
): string {
  return LOCALE_ORDER.map(
    (locale) =>
      `<${tag} lang="${locale}" data-l="${locale}">${escapeHtml(COPY[locale][key])}</${tag}>`,
  ).join(`\n${indent}`)
}

export interface RenderOptions {
  /** 顯示 Android 專用的離線瀏覽提示；預設取 {@link ANDROID_OFFLINE_HINT_ENABLED}。
   *  只對 native target 有意義。 */
  androidOfflineHint?: boolean
  /**
   * `native`（預設）：殼內 `out/offline.html`，`serverUrl` 是重試與探測的目標。
   * `web`（#1674）：`public/offline-basic.html`，由網頁的基本 service worker 在原本
   * 要求的網址上回應。探測同源 `/api/ping`（驗證 Futari 回應標頭且沒有被轉址），通了就
   * `location.reload()`；語系先看 `lang` cookie（四語白名單），再看
   * `navigator.languages`；離線瀏覽提示只在支援 service worker、且使用者還沒打開
   * 離線瀏覽時顯示。web target 不使用 `serverUrl`。
   * native 的輸出必須與加入 web target 之前逐 byte 相同（`__tests__/webOfflinePage.test.ts`）。
   */
  target?: 'native' | 'web'
}

/** 網頁版離線頁的同源探測端點（`app/api/ping/route.ts`）。 */
export const WEB_PROBE_PATH = '/api/ping'

/** 與 lib/offline/preference.ts 的 OFFLINE_PREF_KEY 一致（測試會比對）。 */
export const WEB_OFFLINE_PREF_KEY = 'offline-browsing-enabled'

/** 與 lib/i18n/locales-meta.ts 的 LOCALE_COOKIE 一致（測試會比對）。 */
export const WEB_LOCALE_COOKIE = 'lang'

export function renderOfflinePage(serverUrl: string, options: RenderOptions = {}): string {
  const web = options.target === 'web'
  const androidHint = options.androidOfflineHint ?? ANDROID_OFFLINE_HINT_ENABLED
  const probeUrl = `${serverUrl.replace(/\/+$/, '')}/`
  const titles = Object.fromEntries(
    LOCALE_ORDER.map((locale) => [locale, COPY[locale].documentTitle]),
  )

  return `<!DOCTYPE html>
<!--
  自動產生，請勿手動編輯 — 來源：scripts/build-native-offline-page.ts（${web ? '#1674，web target' : '#1225'}）
  文案來源：lib/i18n/locales/*.ts › nativeOfflinePage
-->
<html lang="${FALLBACK_LOCALE}" data-state="checking">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="${web ? 'light dark' : 'light'}">
<meta name="robots" content="noindex">
<title>${escapeHtml(COPY[FALLBACK_LOCALE].documentTitle)}</title>
<script>
// 在 body 解析之前決定語系，所以不會先閃一下預設語言。
(function () {
  var TITLES = ${toJsLiteral(titles)};
  function pick(tag) {
    var t = String(tag || '').toLowerCase();
    if (!t) return null;
    // 繁體圈（zh-TW / zh-Hant* / zh-HK / zh-MO）走 zh-TW，其餘 zh* 走 zh-CN。
    if (t.indexOf('zh') === 0) {
      return (t.indexOf('hant') >= 0 || t.indexOf('tw') >= 0 || t.indexOf('hk') >= 0 || t.indexOf('mo') >= 0)
        ? 'zh-TW'
        : 'zh-CN';
    }
    if (t.indexOf('ja') === 0) return 'ja';
    if (t.indexOf('en') === 0) return 'en';
    return null;
  }
  var tags = [];
  try {
    tags = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) || [];
  } catch (e) {
    tags = [];
  }
  var locale = null;${web ? webCookieLocaleSnippet() : ''}
  for (var i = 0; i < tags.length && !locale; i++) locale = pick(tags[i]);
  if (!locale) return; // 留在 <html lang> 的預設值
  document.documentElement.lang = locale;
  if (TITLES[locale]) document.title = TITLES[locale];
})();
</script>
<style>${web ? `
  /* 離線頁載入自己的樣式，頁面色票與 app/globals.css 同步。
     Fraunces / Noto Sans TC 離線時拿不到，所以只用系統字。 */
  :root {
    --bg: #efe4db;
    --ink: #2e2319;
    --ink-2: #635246;
    --btn-primary-bg: #b74326;
    --on-fill: #fffada;
    --lamp-ink: ${LANTERN_COLORS.ink};
    --lamp-accent: ${LANTERN_COLORS.accent};
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #1d0f0d;
      --ink: #f7e9e6;
      --ink-2: #c3b1a0;
      --btn-primary-bg: #b8775c;
      --on-fill: #1b0f07;
      --lamp-ink: #f7e9e6;
      --lamp-accent: #fdb18d;
    }
  }` : `
  /* 色票取自 app/globals.css（--bg / --ink / --ink-2 / --btn-primary-* 的 ink 填
     色 + --on-fill）。這頁在 Tailwind 與 CSS 變數之外，值只能寫死；改色票時連這裡
     一起改。字體同理：Fraunces / Noto Sans TC 是網路字體，離線時拿不到，所以只用
     系統字。 */
  :root {
    --bg: #FBEDE0;
    --ink: ${LANTERN_COLORS.ink};
    --ink-2: #7A5848;
    --on-fill: #FFFFFF;
  }`}
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding:
      calc(env(safe-area-inset-top, 0px) + 24px)
      calc(env(safe-area-inset-right, 0px) + 24px)
      calc(env(safe-area-inset-bottom, 0px) + 24px)
      calc(env(safe-area-inset-left, 0px) + 24px);
    background: var(--bg);
    color: var(--ink);
    font-family: 'PingFang TC', 'PingFang SC', 'Hiragino Sans', 'Noto Sans CJK TC',
      'Microsoft JhengHei', system-ui, -apple-system, sans-serif;
    -webkit-text-size-adjust: 100%;
  }
  main {
    width: 100%;
    max-width: 320px;
    text-align: center;
  }
  .lamp {
    display: block;
    margin: 0 auto 20px;
    width: 56px;
    height: 56px;
  }
  h1 {
    margin: 0 0 12px;
    font-size: 22px;
    font-weight: 500;
    line-height: 1.3;
  }
  p {
    margin: 0 0 32px;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.5;
    color: var(--ink-2);
  }
  .retry {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0 20px;
    border-radius: 14px;
    background: var(${web ? '--btn-primary-bg' : '--ink'});
    color: var(--on-fill);
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  .retry:active { opacity: 0.88; }
  /* 語系切換：只有 <html lang> 對得上的那一份可見。四語都寫死在規則裡，
     沒有 :not() 或屬性前綴比對，避免任何一語漏掉時整頁變空白。 */
  .st, .hint { display: none; }
  .st { margin: -16px 0 24px; font-size: 14px; line-height: 1.5; color: var(--ink-2); }
  html[data-state="checking"] .st[data-s="checking"],
  html[data-state="stalled"] .st[data-s="stalled"] { display: block; }
  .st p, .hint p { margin: 0; font-size: 14px; }
  .hint { margin-top: 24px; }
  html[${web ? 'data-hint' : 'data-android'}="1"] .hint { display: block; }${
    web
      ? `
  button.retry { border: 0; font-family: inherit; cursor: pointer; }`
      : ''
  }
  /* 停下來之後的狀態文字比平常多一行，不要貼著按鈕。 */
  html[data-state="stalled"] .st { margin-bottom: 20px; }
  [data-l] { display: none; }
  html[lang="zh-TW"] [data-l="zh-TW"],
  html[lang="zh-CN"] [data-l="zh-CN"],
  html[lang="en"] [data-l="en"],
  html[lang="ja"] [data-l="ja"] { display: revert; }
</style>
</head>
<body>
  <main>
    <!-- 品牌提燈（#1423）。形狀資料與 FutariMark 共用 lib/lanternMark.ts；純 inline SVG：離線頁拿不到任何外部資源，連 favicon 都不行。 -->
    ${lanternSvg(web ? 'web' : 'native')}
    ${localizedBlock('h1', 'title', '    ')}
    ${localizedBlock('p', 'body', '    ')}
    <div class="st" data-s="checking" role="status">
      ${localizedBlock('p', 'status', '      ')}
    </div>
    <div class="st" data-s="stalled" role="status">
      ${localizedBlock('p', 'stalled', '      ')}
    </div>
    ${
      web
        ? `<button class="retry" id="retry" type="button">
      ${localizedBlock('span', 'retry', '      ')}
    </button>`
        : `<a class="retry" id="retry" href="${escapeHtml(serverUrl)}">
      ${localizedBlock('span', 'retry', '      ')}
    </a>`
    }${
      web || androidHint
        ? `
    <div class="hint">
      ${localizedBlock('p', 'offlineBrowsingHint', '      ')}
    </div>`
        : ''
    }
  </main>
<script>
${web ? webControllerScript() : controllerScript(serverUrl, probeUrl)}
</script>
</body>
</html>
`
}

/** 自動返回的 controller（ES5）。規則函式來自 PAGE_LOGIC_SOURCE。 */
function controllerScript(serverUrl: string, probeUrl: string): string {
  return `(function () {
${PAGE_LOGIC_SOURCE}
  var SERVER = ${toJsLiteral(serverUrl)};
  var PROBE_URL = ${toJsLiteral(probeUrl)};
  var KEY_FAILED = 'futari.failedReturns';
  var KEY_LAST = 'futari.lastAutoReturnAt';
  var doc = document.documentElement;
  function read(k) {
    try { var v = sessionStorage.getItem(k); return v === null ? null : Number(v); } catch (e) { return undefined; }
  }
  function write(k, v) {
    try { sessionStorage.setItem(k, String(v)); return true; } catch (e) { return false; }
  }
  function clear(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  function setState(s) { doc.setAttribute('data-state', s); }

  if (/Android/.test(navigator.userAgent || '')) doc.setAttribute('data-android', '1');

  var retry = document.getElementById('retry');
  if (retry) {
    // 手動重試：歸零，這次返回仍由原生看門狗盯著。連結本身照常導向 serverUrl。
    retry.addEventListener('click', function () { write(KEY_FAILED, 0); clear(KEY_LAST); });
  }

  var last = read(KEY_LAST);
  var prev = read(KEY_FAILED);
  // sessionStorage 不可用就無法記住失敗次數，寧可不自動返回。
  if (last === undefined || prev === undefined) { setState('stalled'); return; }
  var failed = nextFailedReturns(prev || 0, last, Date.now());
  if (!write(KEY_FAILED, failed)) { setState('stalled'); return; }
  clear(KEY_LAST);
  if (!canAutoReturn(failed)) { setState('stalled'); return; }

  var attempt = 0, inflight = false, done = false, timer = null;
  function go() {
    if (done) return;
    done = true;
    if (!write(KEY_LAST, Date.now())) { setState('stalled'); return; }
    location.replace(SERVER);
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(probe, ms); }
  function probe() {
    if (done || inflight) return;
    inflight = true;
    var finished = false;
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    function fail() {
      if (finished) return;
      finished = true; clearTimeout(to); inflight = false; attempt++;
      schedule(PROBE_INTERVAL_MS);
    }
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); fail(); }, probeAbortMs(attempt));
    var opts = { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' };
    if (ctrl) opts.signal = ctrl.signal;
    fetch(PROBE_URL, opts).then(function () {
      if (finished) return;
      finished = true; clearTimeout(to); inflight = false;
      go();
    }, fail);
  }
  window.addEventListener('online', function () { clearTimeout(timer); probe(); });
  probe();
})();`
}

/** web target：先從 `lang` cookie 取語系（只收四語白名單內的值），再退回
 *  navigator.languages。cookie 不是 httpOnly（proxy.ts 寫入時沒有設），所以讀得到。 */
function webCookieLocaleSnippet(): string {
  return `
  try {
    var m = /(?:^|;\\s*)${WEB_LOCALE_COOKIE}=([^;]*)/.exec(document.cookie || '');
    var c = m ? decodeURIComponent(m[1]) : '';
    if (TITLES.hasOwnProperty(c)) locale = c;
  } catch (e) {}`
}

/**
 * web target 的自動返回 controller（ES5，#1674）。與 native 版共用
 * PAGE_LOGIC_SOURCE 的規則（探測逾時 4 → 8 → 16 → 30 秒、每 5 秒一次、失敗的
 * 自動返回 2 次就停）。差別：
 *   - 探測同源 `/api/ping`，驗證 Futari 回應標頭（轉址和 captive portal 的 200 都不算）；
 *   - 通了就 `location.reload()`：基本 worker 是在原本要求的網址上回應這頁的，
 *     重新載入就回到那一頁，不需要帶任何目標參數；
 *   - 頁面上的字只來自烤進去的四語區塊，script 只切換 `<html>` 的屬性；
 *     不讀 `location` 的任何欄位，只呼叫 `reload()`。
 */
function webControllerScript(): string {
  return `(function () {
${PAGE_LOGIC_SOURCE}
  var PROBE_URL = ${toJsLiteral(WEB_PROBE_PATH)};
  var PREF_KEY = ${toJsLiteral(WEB_OFFLINE_PREF_KEY)};
  var KEY_FAILED = 'futari.web.failedReturns';
  var KEY_LAST = 'futari.web.lastAutoReturnAt';
  var doc = document.documentElement;
  function read(k) {
    try { var v = sessionStorage.getItem(k); return v === null ? null : Number(v); } catch (e) { return undefined; }
  }
  function write(k, v) {
    try { sessionStorage.setItem(k, String(v)); return true; } catch (e) { return false; }
  }
  function clear(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  function setState(s) { doc.setAttribute('data-state', s); }

  // 離線瀏覽提示：支援 service worker、而且還沒打開離線瀏覽才顯示。
  try {
    if ('serviceWorker' in navigator && localStorage.getItem(PREF_KEY) !== 'true') doc.setAttribute('data-hint', '1');
  } catch (e) {}

  var retry = document.getElementById('retry');
  if (retry) {
    // 手動重試：歸零，重新載入原本那一頁。
    retry.addEventListener('click', function () { write(KEY_FAILED, 0); clear(KEY_LAST); location.reload(); });
  }

  var last = read(KEY_LAST);
  var prev = read(KEY_FAILED);
  // sessionStorage 不可用就無法記住失敗次數，寧可不自動返回。
  if (last === undefined || prev === undefined) { setState('stalled'); return; }
  var failed = nextFailedReturns(prev || 0, last, Date.now());
  if (!write(KEY_FAILED, failed)) { setState('stalled'); return; }
  clear(KEY_LAST);
  if (!canAutoReturn(failed)) { setState('stalled'); return; }

  var attempt = 0, inflight = false, done = false, timer = null;
  function go() {
    if (done) return;
    done = true;
    if (!write(KEY_LAST, Date.now())) { setState('stalled'); return; }
    location.reload();
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(probe, ms); }
  function probe() {
    if (done || inflight) return;
    inflight = true;
    var finished = false;
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    function fail() {
      if (finished) return;
      finished = true; clearTimeout(to); inflight = false; attempt++;
      schedule(PROBE_INTERVAL_MS);
    }
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); fail(); }, probeAbortMs(attempt));
    var opts = { cache: 'no-store', credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer' };
    if (ctrl) opts.signal = ctrl.signal;
    fetch(PROBE_URL, opts).then(function (res) {
      if (finished) return;
      if (!res || res.redirected || (res.status !== 204 &&
          (res.status !== 200 || res.headers.get(${toJsLiteral(PING_HEADER)}) !== ${toJsLiteral(PING_VALUE)}))) { fail(); return; }
      finished = true; clearTimeout(to); inflight = false;
      go();
    }, fail);
  }
  window.addEventListener('online', function () { clearTimeout(timer); probe(); });
  probe();
})();`
}

// 原版燈籠的淺色及獨立 SVG 的 fallback。
const LANTERN_COLORS = { ink: '#3A2419', accent: '#E08856' } as const

function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

export function lanternSvg(target: 'native' | 'web' | 'standalone' = 'standalone'): string {
  const parts = LANTERN_PARTS.map((p) => {
    const attrs = Object.entries(p.attrs).map(([k, v]) => `${kebab(k)}="${v}"`)
    if (target === 'native') {
      attrs.push(`fill="${p.fill === 'none' ? 'none' : LANTERN_COLORS[p.fill]}"`)
      if (p.stroke) attrs.push(`stroke="${LANTERN_COLORS[p.stroke]}"`)
    } else {
      const fill = p.fill === 'none' ? 'none' : `var(--lamp-${p.fill},${LANTERN_COLORS[p.fill]})`
      const stroke = p.stroke ? `;stroke:var(--lamp-${p.stroke},${LANTERN_COLORS[p.stroke]})` : ''
      attrs.push(`style="fill:${fill}${stroke}"`)
    }
    return `<${p.tag} ${attrs.join(' ')}/>`
  })
  const namespace = target === 'standalone' ? ' xmlns="http://www.w3.org/2000/svg"' : ''
  return `<svg class="lamp"${namespace} viewBox="${LANTERN_VIEWBOX}" fill="none" aria-hidden="true">
      <g transform="${LANTERN_GROUP_TRANSFORM}">
        ${parts.join('\n        ')}
      </g>
    </svg>`
}

/** web target 的輸出，給 scripts/build-web-offline-basic.ts 用。 */
export function renderWebOfflinePage(): string {
  return renderOfflinePage('', { target: 'web' })
}

function main(): void {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const outDir = join(repoRoot, WEB_DIR)
  const outFile = join(outDir, OFFLINE_PAGE_FILENAME)

  mkdirSync(outDir, { recursive: true })
  writeFileSync(outFile, renderOfflinePage(resolveServerUrl()), 'utf8')

  console.log(`[native-offline-page] wrote ${WEB_DIR}/${OFFLINE_PAGE_FILENAME}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
