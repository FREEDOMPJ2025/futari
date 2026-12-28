# Cloudflare Workers 正式站部署

正式站由 GitHub Actions「Deploy Workers」手動部署。合併 `main` 不會自動部署。這個 workflow 尚未實際執行過，設定完成後的第一次執行才算實測。

## 一次性設定

1. 在 Cloudflare dashboard 的 **Account API tokens** 頁建立由帳號持有的 token。
   - 權限只給 Workers `Editor`，範圍選 individual Worker `futari`。若 dashboard 沒有單一 Worker 選項，改用 Workers product 範圍的 `Editor`（等同舊名 `Workers Scripts` → Edit／Write），這會允許修改帳號下所有 Worker。`Editor` 無法建立新 Worker，填錯 Worker 名稱或 account ID 時會失敗，避免意外建立 Worker。
   - 不需要 Zone 權限。`wrangler.jsonc` 沒有 `routes`，Custom Domain 已在 dashboard 掛好。官方文件說明，部署時若未新增、修改或移除 Route 或 Custom Domain，只需 Worker `Editor`。
   - 不需要 KV、R2 或 D1 權限。依官方綁定段落及 Wrangler 對 `IMAGES` 的處理，此綁定用 Worker `Editor` 即可部署。官方段落以 KV、R2、D1 為例，未逐字列出 Images。
   - `Edit Cloudflare Workers` 範本還包含 Workers Routes Write、KV、R2、Tail、帳號設定讀取及使用者資料讀取，避免直接套用。
   - 以上依官方文件（查閱日 2026-12-27）及 Wrangler 4.160.1 原始碼整理，**未用真實 token 實測**。首次部署若遇權限錯誤，先貼錯誤訊息回報，請勿貼 token 或直接換用範本。確認原因後再加權限。建議設定到期日並在到期前換發。

   [Workers 權限](https://developers.cloudflare.com/workers/authorization/workers/) · [權限總覽](https://developers.cloudflare.com/workers/authorization/) · [GitHub Actions 設定](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) · [API token 範本](https://developers.cloudflare.com/fundamentals/api/reference/template/)

2. **選用但強烈建議**。在 GitHub **Settings → Environments** 先建立 `production`。在 **Deployment branches and tags** 選 **Selected branches and tags**，只加一條 `main` 分支規則。
   - 有寫入權的人可以在自己的分支改掉 workflow 內的 ref 檢查，再從該分支觸發。Environment 的分支限制由 GitHub 執行，分支上的變更無法改掉它。
   - 若 `production` 不存在，GitHub 會在首次執行時自動建立同名且無保護的 environment。[GitHub environment 設定](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
3. 把下列 Secrets 和 Variables 都加在 `production` environment。放在 repo 層級也能執行，但任何分支的 workflow 都能讀取，environment 的分支限制就擋不住。

## Secrets 清單

缺少任一 Secret 或 Variable 時，workflow 會在安裝前列出所有缺項並停止。兩張表的「缺了會怎樣」描述沒有這道檢查時的結果。

| 名稱 | 用途 | 缺了會怎樣 |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | 授權 Wrangler 部署正式 Worker。 | 無法部署。 |
| `CLOUDFLARE_ACCOUNT_ID` | 指定正式 Worker 所在帳號。 | Wrangler 得自行查帳號，窄權限 token 查不到就會失敗。 |
| `SENTRY_AUTH_TOKEN` | 建置時上傳 source map，token 須有上傳權限。 | 建置不報錯但會跳過上傳，Sentry 堆疊難以判讀。 |

## Variables 清單

| 名稱 | 用途 | 缺了會怎樣 |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | 設定正式站網址。 | canonical、sitemap 及邀請連結會指向錯誤網址。 |
| `NEXT_PUBLIC_SUPABASE_URL` | 設定正式 Supabase 專案網址。 | 登入與資料讀寫失敗。 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 提供 Supabase 公開 anon key，請勿使用 service role key。 | 登入與資料讀寫失敗。 |
| `NEXT_PUBLIC_POSTHOG_KEY` | 啟用前端分析。 | 分析靜默關閉。 |
| `NEXT_PUBLIC_POSTHOG_HOST` | 指定分析事件的接收主機。 | GitHub 傳入空字串，程式的 `??` 預設值不生效，事件送不出去。 |
| `NEXT_PUBLIC_SENTRY_DSN` | 設定瀏覽器錯誤上報。 | 瀏覽器端錯誤不會上報。 |

- `FUTARI_DEPLOY_ENV`、`FUTARI_BUILD_SHA` 由 workflow 設定，無須建立。
- `NEXT_PUBLIC_*` 會打進公開的前端產物，請放在 Variables。值以現行正式站為準，變更後須重新部署才生效。
- `DATABASE_URL`、`ENCRYPTION_*`、`SENTRY_DSN` 等執行時變數及 Secrets 留在 Cloudflare Worker，請勿放入 GitHub。[切站手冊的環境變數](cloudflare-workers-cutover.md#環境變數)

## 部署步驟

1. 確認要上的內容已合併至 `main`，且 CI 通過。
2. 若有 DB schema 變更，**先手動套用正式資料庫 migration 並檢查，再部署**。順序錯了，新程式讀到不存在的欄位，頁面會直接報錯。[正式 migration 操作手冊](superpowers/ops-runbook.md)
3. 開啟 **Actions → Deploy Workers → Run workflow**，選 `main` 分支後執行。
4. 等 workflow 成功後，依[部署後驗收](#部署後驗收)檢查。

- 部署最新版一律按 **Run workflow**。舊 run 的 **Re-run** 會用當時的 commit 重建並部署，可能靜默退版。
- 連按多次會排隊，進行中的部署會繼續。GitHub 只保留最新一個等待中的 run，較早等待的會被取消。[GitHub 並行控制](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)
- 部署會以 `wrangler.jsonc` 覆寫 dashboard 上改過的非變數設定。`keep_vars` 會保留 dashboard 的執行時變數與 Secrets。
- `wrangler.jsonc` 未設定 `workers_dev`，每次部署都會開啟 `workers.dev` 網址。

## Workers Logs

- 重新部署後才生效。日誌保留 7 天，無法在 `wrangler.jsonc` 設定保留期限。
- Workers Paid 每個計費週期內含 50 GB 日誌擷取量與 10 GB-month 儲存量。超額擷取每 GB 收 US$0.25，超額儲存每 GB-month 收 US$0.10。額度由同一帳號下的觀測產品共用。[Cloudflare 觀測定價（查閱日 2026-12-28）](https://developers.cloudflare.com/observability/pricing/)
- 日誌收錄 `console` 輸出與未捕捉的錯誤。逐請求的 invocation logs 已停用。請勿用日誌查請求清單、單筆請求的 CPU 用量或執行結果。到 Cloudflare dashboard 的 **Metrics** 查看 **Exceeded CPU** 次數。
- 新增伺服器端 `console` 輸出時，請勿記錄 token、電子郵件地址或完整網址。Workers Logs 不經 Sentry 清洗。

## 部署後驗收

以下正式網域的 GET 結果已於 2026-12-28 在現行正式站驗證。

1. 檢查網站是否可達。

   ```sh
   curl -sS -o /dev/null -D - https://futari.southern-light.dev/api/ping
   ```

   預期 HTTP 200，並有 `x-futari-ping: ok`、`x-frame-options: DENY`、`cache-control: no-store, max-age=0`。這一步只檢查網站是否可達，Auth 與 DB 由下方人工驗收。

2. 檢查公開頁與未登入導轉。

   ```sh
   for route in / /sign-in /dashboard; do
     curl -sS -o /dev/null -w "%{http_code} $route %{redirect_url}\n" "https://futari.southern-light.dev$route"
   done
   ```

   預期 `/`、`/sign-in` 回 200，`/dashboard` 未登入時回 307，`location: /sign-in?next=%2Fdashboard`。指令會把導轉目標印成完整網址。

3. 檢查建置是否帶入正確的 `NEXT_PUBLIC_APP_URL`。

   ```sh
   curl -sS https://futari.southern-light.dev/ | grep -oF '<link rel="canonical" href="https://futari.southern-light.dev"/>'
   ```

   預期印出 `<link rel="canonical" href="https://futari.southern-light.dev"/>`。

4. 核對部署版本。

   ```sh
   curl -sS https://futari.southern-light.dev/sw.js | grep -oE '[0-9a-f]{40}' | sort -u
   gh run list -R FREEDOMPJ2025/futari --workflow deploy-workers.yml --limit 1 --json headSha,conclusion,url
   ```

   `sw.js` 印出的 commit SHA 來自 `FUTARI_BUILD_SHA`，須等於該次成功 run 的 `headSha`。先核對 `url` 是本次 run。比對以該次 run 為準，因為 `origin/main` 可能在部署後已有新 commit。

5. 用瀏覽器登入並開啟一個帳本。新增一筆測試紀錄，重新整理後確認仍在，再刪除。確認圖片正常顯示。上述 `curl` 無法發現 Supabase 變數或執行時 Secrets 設錯，須實際登入驗收。

任何一項不符時，先保留 run 連結並依[回退](#回退)處理，暫勿重跑。

## PR 預覽

每個 PR 沒有獨立預覽網址。需要時手動部署到既有的 staging Worker，見[切站清單](cloudflare-workers-cutover.md#ray-切站清單)第 3 步。這個 workflow 只部署正式站。

## 回退

- 依[切站手冊的資料庫與回退](cloudflare-workers-cutover.md#資料庫與回退)操作。Worker 回退不會還原 DB migration。
- 請保留 `vercel.json` 供備援使用，`next.config.ts` 也仍會讀取其中的 headers。
