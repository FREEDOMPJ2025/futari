---
name: verify
description: >
  驗證 Futari 的 PR 或指定 head。使用時機包含「驗證 PR」、「跑 CI 檢查」、
  「看 preview」、「四語截圖」、「反向驗證」、「驗收 migration」與
  "verify this change"。依改動範圍選檢查，回報實跑證據與未驗項目。
---

# verify

## 0. 使用時機

用於驗收指定的 Futari PR 或 commit。只查設計、啟動開發伺服器或準備發版時，依各自的流程走。這份是 Futari 的驗收清單，獨立 verifier 的角色與批次驗證規則見 [ship-issue §4d](../ship-issue/SKILL.md#4d-派-pilotfishverifier) 和 [§8](../ship-issue/SKILL.md#8-批次驗證多條-pr使用者要-merge-一批-pr-之前)。

## 1. 比照 CI 的本機檢查

[Web CI](../../../.github/workflows/ci.yml) 只在 PR 的目標分支是 `main` 時觸發，Node 版本讀 [`.nvmrc`](../../../.nvmrc)。在 repo 根目錄依序執行。

| 步驟 | 指令 | CI 有跑 | 備註 |
|---|---|---|---|
| 安裝 | `npm ci` | 有 | 依 lockfile 安裝，exit 0。（已實跑 2026-12-24） |
| Lint | `npm run lint` | 有 | `eslint --max-warnings 0`，建置前 exit 0。（已實跑 2026-12-24） |
| 型別檢查 | `npx tsc --noEmit` | 有 | exit 0，約 15 秒。（已實跑 2026-12-24） |
| 測試 | `npm run test:ci` | 有 | 412 個測試檔、6349 項測試全數通過，機器閒置時約 40 秒。（已實跑 2026-12-24） |
| 建置 | `npm run build` | 有 | `next build --webpack`，空環境且無 `.env.local` 時 exit 0，約 33 秒。（已實跑 2026-12-24） |
| 文件健檢 | `bash scripts/check-docs.sh` | 無 | CI 沒跑，本機要跑。全數通過。（已實跑 2026-12-24） |

- CI 從乾淨 checkout 先跑 lint，此時還沒有 `public/sw-basic.js`。[`prebuild`](../../../package.json) 透過[產物腳本](../../../scripts/build-web-offline-basic.ts)產生這個已列入 gitignore 的檔案。失效的樣子是建置後 lint 只在這個產物報兩個未使用的 catch 參數 `e` 警告（`@typescript-eslint/no-unused-vars`），0 個錯誤，因 `--max-warnings 0` 以 exit 1 結束。（已實跑 2026-12-24）
- 建置後改跑 `npx eslint --max-warnings 0 --ignore-pattern public/sw-basic.js`，exit 0。（已實跑 2026-12-24）
- `npm run test:ci` 使用 [`vitest.config.ci.ts`](../../../vitest.config.ci.ts)，排除需要 dev 資料庫的整合測試，清單見設定檔。`npm run test:run`（未實跑）跑完整測試集，需要透過 `.env.local` 連 dev 資料庫。執行前先做第 5 節的環境確認，禁止指向 prod。
- 機器負載高時，[匯入精靈](../../../tests/import-wizard-i18n-a11y.test.tsx)、[基本離線頁](../../../tests/offline-basic-1674.test.tsx)、[Sentry frame 清理](../../../tests/sentry-frame-scrub.test.ts)曾回報偶發逾時。這次在機器閒置時跑完整 CI 測試集，三檔都通過，未重現逾時。（已實跑 2026-12-24）
- 失效的樣子是整套測試出現 timeout，單檔重跑卻通過。遇到上述檔案失敗，先把路徑代入 `npx vitest run --config vitest.config.ci.ts <file>` 再判斷。若單檔通過，在報告保留首次失敗和「flaky, passed on rerun」，勿在無關 PR 順手修。（未實跑）
- Web build 的空環境結果符合 CI workflow 註解，`npm run build` 無須填假值。（已實跑 2026-12-24）環境設定用於執行期和 Sentry source map 上傳。要啟動 app 時看 [run-oikos](../run-oikos/SKILL.md) 與[環境範本](../../../.env.local.example)。
- [文件健檢](../../../scripts/check-docs.sh)查 Markdown 破鏈、`CLAUDE.md` 引用的程式路徑、spec 與 INDEX 的雙向覆蓋，以及 spec 的發布版本。[Vitest 基礎設定](../../../vitest.config.ts)排除 `.claude/**`，skill 檔在這組檢查中只由文件健檢驗相對連結。

## 2. Preview 與瀏覽器走查

- （未實跑）有 Vercel preview 時，在該 PR 的部署上走查。遇到 SSO 擋住就停止並回報，勿繞過 SSO。需本機啟動時看 [run-oikos](../run-oikos/SKILL.md)。
- （未實跑）依全域 `agent-browser` skill 使用 `playwright-cli` wrapper。每個任務取唯一 session 名，每條 CLI 指令都帶 `-s=<task>`，從 `/tmp/<task>` 的暫存目錄執行，讓 CLI 寫的 `.playwright-cli/` 快照留在 repo 外。公開頁預設用 headless、記憶體 session，省略 `--profile`。
- （未實跑）登入後頁面使用共享 agent profile，由使用者以 `playwright-agent-login <url>` 親自登入並關閉視窗後，再以 `playwright-cli -s=<task> open --profile=agent <url>` 開啟。獨立 verifier 的登入頁驗證依 [ship-issue §4d](../ship-issue/SKILL.md#4d-派-pilotfishverifier) 分工。Agent 不輸入登入憑證、不讀 cookie 值，也不在共享 profile 跑 `state-save` 或任何 `cookie-*` 指令（含 `cookie-list`、`cookie-get`）。禁止 `attach`、`--cdp`、`kill-all`。

- （未實跑）依第 3 節透過介面切換語系時，後續使用同一個共享 agent profile 的人都會沿用這個語系偏好。走查前先記下原本的語系，完成後切回。

下表是 2026-12-24 在公開首頁的操作紀錄。先把佔位符換成實際任務名稱、公開網址或檔名。

| 指令 | 結果 |
|---|---|
| `playwright-cli -s=<task> open --device "iPhone 14" <url>` | Viewport 390×664。裝置名稱區分大小寫，使用 `"iphone 14"` 會得到 `Unknown device`。（已實跑 2026-12-24） |
| `playwright-cli -s=<task> eval '() => ({w: window.innerWidth, h: window.innerHeight})'` | 確認 viewport。（已實跑 2026-12-24） |
| `playwright-cli -s=<task> set-color-scheme dark` | `matchMedia('(prefers-color-scheme: dark)').matches` 為 `true`。（已實跑 2026-12-24） |
| `playwright-cli -s=<task> screenshot --filename=/tmp/<task>/<name>.png` | 截圖寫到指定檔案。（已實跑 2026-12-24） |
| `playwright-cli -s=<task> resize 1280 800` | `innerWidth` 變成 1280。（已實跑 2026-12-24） |
| `playwright-cli -s=<task> cookie-set <name> <value>` | 只用於記憶體 session 的一般偏好。（已實跑 2026-12-24） |
| `playwright-cli -s=<task> close`，再跑 `pgrep -fl <task>` | 完成走查時逐一關閉自己的 session，確認沒有留下自己的瀏覽器程序。這次 `pgrep` 無輸出。（已實跑 2026-12-24） |

## 3. 截圖矩陣

（未實跑）受影響頁面各跑 `zh-TW`、`zh-CN`、`en`、`ja`，每語系各 390 與 1280 px。若受驗分支含 `lib/theme.ts` 且使用 `futari_theme` cookie，再覆蓋 light 和 dark。用畫面上的偏好設定切換明暗，並用 `set-color-scheme` 核對跟隨系統的行為。其餘分支只截 light。

| 頁面類別 | 頁面、語系與登入 | 看什麼 |
|---|---|---|
| 公開頁（未實跑） | `/<locale>`、`/<locale>/sign-in`、一個搬遷頁（如 `/<locale>/migrate/moneybook`）、`/<locale>/privacy`、`/<locale>/terms`。用 URL 前綴切語系，免登入。 | 390 px 有無橫向溢出，`ja`、`en` 長字串有無截斷，首屏的安全區留白與文字對比。 |
| 登入後（未實跑） | `/dashboard`、`/records`、`/assets`、`/review`、`/settings`、`/trips`、`/outings`。由共享 agent profile 看，透過介面切換語系，頁面讀 `LOCALE_COOKIE`。 | 390 px 檢查列表和表單溢出，`ja`、`en` 標籤有無截斷，固定區域的安全區留白與控制項對比。 |

- （未實跑）語系分流見 [`proxy.ts`](../../../proxy.ts)、[語系常數](../../../lib/i18n/locales-meta.ts)和 [CLAUDE.md 架構速查](../../../CLAUDE.md#架構速查)。安全區檢查見 [CLAUDE.md 的 `pt-12` 說明](../../../CLAUDE.md#ai-開發協作規則)。
- （未實跑）截圖用 `/tmp/<task>/<page>-<locale>-<width>-<theme>.png` 命名，勿提交。公開頁截圖可附 PR。帳本或個資截圖只走私密管道，公開展示改用 demo 資料。
- [Demo 帳本腳本](../../../scripts/og/seed-demo-ledgers.ts)是給商店截圖準備各語系示範資料，只接受 dev 資料庫。執行前先確認第 5 節的目標，依腳本說明先預覽計畫。預設是 dry run，只印計畫，不寫入資料庫或檔案。（已讀程式碼，未實跑）

## 4. 反向驗證與實際取樣

（未實跑）在 `/tmp/<task>` 用 `git clone` 建可丟棄的本機 clone，切到本次要驗的 commit。在 clone 暫時移除本次新增的功能實作，只跑新增的測試，應得到失敗。還原實作再跑同一組，應通過。報告寫明兩次結果。保持原 PR 分支及其 worktree 的實作完整。

| 實際取樣 | 驗什麼 |
|---|---|
| Server Action（未實跑） | 需要時在獲授權的 preview 或本機 production runtime 看一次真實請求與畫面。production 會把丟出的錯誤訊息換成 digest。[`action-result-wire`](../../../tests/action-result-wire.test.ts) 已用正式序列化器驗回傳值，實際請求補驗頁面如何呈現。見 [CLAUDE.md 架構速查](../../../CLAUDE.md#架構速查)。 |
| 主題首屏（未實跑） | 僅在有主題功能的分支，取實際 HTML 和瀏覽器首屏，核對主題屬性、`theme-color` 與載入時是否閃色。 |
| Web service worker（未實跑） | 用 `npm run build && npm run start`，在瀏覽器確認 worker 註冊和離線頁。開發模式停用完整 worker。見 [Next 設定](../../../next.config.ts) 與[離線瀏覽設計](../../../docs/superpowers/specs/offline-browsing-design.md)。 |
| 原生殼（未實跑） | WebView 的登入回跳、推播或裝置差異需在實際原生殼取樣。走 [ship-native](../ship-native/SKILL.md) 的實機驗收。 |

（未實跑）公開探測路由可用 `curl -sI http://localhost:3000/api/ping`，預期 204。登出狀態下開 `/dashboard` 預期 307 到語系對應的登入頁。參考[探測路由測試](../../../tests/offline-basic-routes-1674.test.ts)與 [run-oikos](../run-oikos/SKILL.md#direct-invocation-drive-the-running-app)。

## 5. Supabase migration 與 RLS

- （未實跑）任何 `npm run db:migrate` 或 DB 腳本執行前，先按 [CLAUDE.md 環境表](../../../CLAUDE.md#環境)確認 `.env.local` 指向 dev。以下本機檢查只用 dev 測試資料與 dev 憑證，禁止對 prod 執行。
- （未實跑）核對手寫檔名 `drizzle/NNNN_name.sql` 與手動維護的 [`drizzle/meta/_journal.json`](../../../drizzle/meta/_journal.json)。失效的樣子是漏填 journal 時，migration 回報成功，SQL 檔卻被跳過。套用後要核對資料效果。見 [Drizzle Migrations](../../../docs/superpowers/ops-runbook.md#drizzle-migrations)。
- （未實跑）dev 與 prod 都需套用 migration。prod 由人員依 runbook 套用並檢查，完成後才合併 `main → release`。安排 rollout 時核對 schema 上線順序。順序反了，程式一上線就可能因讀到尚未建立的欄位而報錯。見 [CLAUDE.md 部署流程](../../../CLAUDE.md#部署流程)。
- （未實跑）每張新表檢查 `ENABLE ROW LEVEL SECURITY`。帳本資料供瀏覽器讀取時，檢查依成員身分限制的 SELECT policy，參考 [RLS migration](../../../drizzle/0044_missing_rls_policies.sql)。有訂閱時也檢查 Realtime publication。每次套用後依 [ops-runbook](../../../docs/superpowers/ops-runbook.md) 的「每次 migration 之後：覆蓋檢查」核對 runtime 資料庫權限。
- （未實跑）在 dev 用兩本專用測試帳本 A、B 和各自獨立的登入者。以 A 的使用者從瀏覽器 Supabase client 讀 B 的測試資料，確認查不到。以 A 呼叫受驗的 server action 並傳入 B 的測試資源 ID，確認伺服器拒絕，且從 B 確認資料毫無變動。回報實際拒絕結果，包含 action wrapper 回傳的錯誤或拋出的錯誤。見[授權設計的驗收條件](../../../docs/superpowers/specs/authorization-design.md#acceptance)與 [Server Action 回傳契約](../../../CLAUDE.md#架構速查)。

## 6. 驗證報告

報告開頭寫 PR 或任務編號及實際驗過的 head SHA。依 [ship-issue §6](../ship-issue/SKILL.md#6-關卡-pr-驗收) 和 [§8e](../ship-issue/SKILL.md#8e-報告與轉交) 處理驗收、批次報告和 merge head。

- **已實跑**　列指令或操作、結果、執行環境、證據。若有重跑或反向驗證，保留原始結果。
- **未實跑**　列項目與原因，包含被 SSO 擋住、需使用者登入或需實機的部分。
