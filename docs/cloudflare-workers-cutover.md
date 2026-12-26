# Futari 切換至 Cloudflare Workers（#2002）

Futari 以 Next.js 16.5.3 的 Webpack 產物交給 OpenNext 1.21.2。原有 prebuild 產生離線頁與 CSP hash，Serwist 產生服務工作者。Workers Static Assets 直接服務檔案時，由產物的 `_headers` 套用相同的安全及快取規則。公開頁的 legacy `?lang=` 導轉、登入導轉及回呼仍走 Next Proxy／路由。Vercel 設定保留供回退。 [OpenNext CLI](https://opennext.js.org/cloudflare/cli) · [Static Assets headers](https://developers.cloudflare.com/workers/static-assets/headers/)

## Ray 切站清單

1. 在 Cloudflare 啟用 **Workers Paid**。最低 US$5／帳號／月，含 1,000 萬請求與 3,000 萬 CPU ms。Free 每次僅 10 ms CPU，正式站的 SSR／Node Proxy 採 Paid。Images 是獨立配額。確認 Images 有足夠的每月轉換額度並觀察使用量。現有 `next/image` 寬度、來源限制及載入方法沿用 IMAGES binding。 [Workers 定價](https://developers.cloudflare.com/workers/platform/pricing/) · [Images 定價](https://developers.cloudflare.com/images/pricing/) · [OpenNext Images](https://opennext.js.org/cloudflare/howtos/image)
2. 用 Node 26、`npm ci` 與下表建置變數執行 `npm run build:workers`。用 `npm run preview:workers -- --port 8788` 驗證本機 workerd。請以乾淨 checkout 從部署環境注入變數，避免把本機 dotenv 檔或 runtime Secrets 帶進 OpenNext 產物。 [Workers OpenNext](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [OpenNext 環境變數](https://opennext.js.org/cloudflare/howtos/env-vars)
3. 建置 staging 時設 `FUTARI_DEPLOY_ENV=preview` 與測試 Supabase 公開變數。用 `npm run deploy:workers -- --name futari-staging` 部署到獨立 Worker，並在該 Worker 的 Settings → Variables and Secrets 設測試綁定。驗證登入、session refresh、登出、帳本新增修改與重載、圖片及 PWA。通過後用正式 build 變數重新建置，再對 `futari` 執行 `npm run deploy:workers`。先設正式 Worker 的 runtime 變數／Secrets，以預覽主機檢查 SSR、`/api/ping`、安全 headers 與靜態資產。
4. Supabase Auth 保持原正式 Site URL `https://futari.southern-light.dev`，核對 Redirect URLs 包含 `https://futari.southern-light.dev/auth/callback` 與現行原生 `dev.southernlight.futari://login-callback/**`。測試主機僅在測試 Supabase 加其確切 callback。Google／Apple 上游仍回同一 Supabase Auth 端點。沿用同主機與 Supabase 專案以保留 cookie 範圍。Cloudflare Cache Rules 避開帶 session／Set-Cookie 的回應及 Auth、保護頁、分享路徑。 [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [Supabase SSR 快取](https://supabase.com/docs/guides/auth/server-side/advanced-guide)
5. 留下 Vercel 正式部署及原 DNS 記錄的 type、target、proxy、TTL。確認 staging 通過後，移除同名舊 DNS 記錄，在 Worker 的 Settings → Domains & Routes 新增 Custom Domain `futari.southern-light.dev`，確認憑證與 HTTPS 生效。Custom Domain 會建立 DNS，現有同名 CNAME 會擋住新增。重新實測 Web Google／Apple、iOS／Android 回呼、帳本讀寫及離線重開。Sentry Uptime 設 `GET https://futari.southern-light.dev/api/ping`，以直接回應 204 為預期。若 #2003 先合入，依整合版本驗證 200 和探針識別 header。它檢查網站可達性，Auth 與 DB 另外用測試帳號驗證。核對瀏覽器與伺服器事件仍進原 Sentry 專案且維持遮罩。 [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [Sentry Uptime](https://docs.sentry.io/product/monitors-and-alerts/monitors/uptime-monitoring/)

## 環境變數

| 階段 | 值 |
| --- | --- |
| Build 公開變數 | `NEXT_PUBLIC_APP_URL`（正式 canonical URL）、`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`（公開 anon／publishable key）、`NEXT_PUBLIC_SENTRY_DSN`、`NEXT_PUBLIC_POSTHOG_KEY`／`NEXT_PUBLIC_POSTHOG_HOST`（依現行設定） |
| Build 發布識別 | `FUTARI_DEPLOY_ENV=production`（staging 用 `preview`）、`FUTARI_BUILD_SHA`（部署 commit SHA，Workers Builds 也可用 `WORKERS_CI_COMMIT_SHA`）。Service worker 用這個 SHA 判斷 precache 更新。 |
| Build Secrets | `SENTRY_AUTH_TOKEN` 選填，只在建置上傳 sourcemaps 時需要。 |
| Runtime Secret | `DATABASE_URL`（現行 Supabase transaction-mode pooler URL，建議 TLS）、沿用帳本加密的 `ENCRYPTION_KEY`／`ENCRYPTION_KEYS` 原值。 |
| Runtime 變數 | `ENCRYPTION_WRITE_KID`（依現行 keyring）、`SENTRY_DSN`（伺服器 DSN）；其他 runtime 旗標按現行用途核對。 |

Wrangler 保留在 Cloudflare Dashboard 設定的 runtime 變數和 Secrets。公開的 `NEXT_PUBLIC_*` 由 Next 內嵌。更新時重新 build。加密 keyring 照現有線上版本配置，金鑰變動會影響既有欄位解密。Supabase Edge Functions 和排程的 Secrets 留在原服務。

## 資料庫與回退

- Workers 每個有查詢的請求建立一個 lazy Postgres.js pool，同請求共用 Drizzle，交易由同一連線執行。Next `after()` 在回應結束後歸還連線。Supabase transaction pooler 使用 `prepare: false`。
- 建議切站後以 staging 專案驗證 Hyperdrive，再評估接入。Cloudflare 建議讓 Hyperdrive 對接 Postgres origin 或相容的 session endpoint，驗證後從 binding 取得連線字串，關閉查詢快取以維持記帳寫入後立即讀取的一致性。使用 Postgres.js 配 Hyperdrive 時須移除 `prepare: false`，以免 transaction pooling 連線卡住。 [Hyperdrive 連線生命週期](https://developers.cloudflare.com/hyperdrive/concepts/connection-lifecycle/) · [Postgres.js](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/postgres-js/) · [Hyperdrive 查詢快取](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/)
- Worker 上一版可用時，從 Deployments 回退至已驗證的版本。若整體切回 Vercel，移除 Worker Custom Domain，還原原 DNS 及 Vercel 網域關聯，等 HTTPS 恢復後重跑 Uptime、回呼與讀寫。保留舊 Vercel 部署和 Supabase 設定直到切站穩定。 [Workers 回退](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)
