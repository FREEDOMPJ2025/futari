# 威脅模型 / Threat model

Futari 是給兩個人一起記帳的服務。這份文件的用途限於說明本 repo 目前的實作，以及維護時需要留意的範圍。這份實作說明不提供安全保證，也不界定可測試的範圍。實作會隨程式變更，安全疑慮請依[安全政策](../SECURITY.md#回報方式--how-to-report)私下回報。

Futari is a shared ledger for two people. This document is for understanding what the repository does today and what maintainers review. This description makes no security guarantees and does not define what may be tested. The implementation can change. Please report concerns privately through the [security policy](../SECURITY.md#回報方式--how-to-report).

## 在意什麼 / What we care about

### 帳本之間的隔離 / Isolation between ledgers

瀏覽器的 Supabase 路徑（含 Realtime）由資料列層級安全政策（RLS）判斷可見範圍。[資料表定義](../lib/db/schema.ts)裡的表都能在 repo SQL 找到啟用 RLS 的記錄。帳本資料的讀取政策會依登入者的成員身分限縮可見範圍。修改前請讀[基礎政策](../db/rls/policies.sql)和[後續 migration](../drizzle/0044_missing_rls_policies.sql)。

The browser’s Supabase path, including Realtime, uses row-level security (RLS) policies to determine row visibility. Repository SQL enables RLS for each table in the [schema](../lib/db/schema.ts). Ledger read policies limit visibility based on the signed-in user’s membership. Read the [base policies](../db/rls/policies.sql) and a [later migration](../drizzle/0044_missing_rls_policies.sql) before changing this path.

伺服器的資料庫連線不經 RLS，因此存取檢查寫在伺服器程式裡。由登入者推導[可用帳本](../lib/auth/viewer.ts)與[寫入範圍](../lib/actionContext.ts)，再按操作檢查傳入的[成員](../lib/auth/member.ts)或[愛物](../lib/auth/asset.ts)是否屬於該帳本。修改前請讀[授權設計](superpowers/specs/authorization-design.md)。

The server’s database connection does not go through RLS, so access checks live in server code. Server code derives the [viewer’s ledger](../lib/auth/viewer.ts) and [write scope](../lib/actionContext.ts) from the signed-in user and checks submitted [member](../lib/auth/member.ts) or [asset](../lib/auth/asset.ts) references where the operation calls for it. Read the [authorization design](superpowers/specs/authorization-design.md) before changing this path.

### OAuth 回跳與 PKCE / OAuth redirect and PKCE

瀏覽器 OAuth 的 PKCE 驗證值由 Supabase SSR 套件存在 cookie。[回跳路由](../app/auth/callback/route.ts)用 `exchangeCodeForSession` 交換登入工作階段，透過 [`safeSameOriginUrl`](../lib/auth/nativeRedirect.ts) 限制後續跳轉為同源網址。交換失敗時，觀測事件記錄錯誤分類，原始交換錯誤留在該流程內。

For browser OAuth, the Supabase SSR package stores the PKCE verifier in a cookie. The [callback route](../app/auth/callback/route.ts) exchanges the code for a session with `exchangeCodeForSession` and uses [`safeSameOriginUrl`](../lib/auth/nativeRedirect.ts) to keep the onward redirect on the same origin. On exchange failure, telemetry records an error classification and the original exchange error stays within the callback flow.

原生殼走瀏覽器 OAuth 時，使用自訂 scheme 的 deep link 回到 App。實際生效的回跳允許清單由身分驗證服務在 repo 外設定。修改前請讀[原生登入設計](superpowers/specs/native-auth-design.md)與 [Apple 登入設計](superpowers/specs/sign-in-with-apple-design.md)，並對照[跳轉測試](../tests/native-redirect.test.ts)與[交換失敗測試](../tests/auth-callback-failure.test.ts)。

When a native shell uses browser OAuth, a custom-scheme deep link returns control to the app. The active redirect allow-list is configured in the authentication service outside this repository. Before making changes, read the [native sign-in design](superpowers/specs/native-auth-design.md) and [Apple sign-in design](superpowers/specs/sign-in-with-apple-design.md), then review the [redirect tests](../tests/native-redirect.test.ts) and [exchange failure tests](../tests/auth-callback-failure.test.ts).

### 事件與日誌的機敏資料 / Sensitive data in events and logs

[Sentry 遮罩](../lib/observability/sentryScrub.ts)會清理網址、移除請求的 cookie、標頭、本文與使用者 IP，並把邀請和出遊分享網址中的 token 換成 `:token`。[資料庫查詢層](../lib/db/sanitizingQuery.ts)以[錯誤清理函式](../lib/db/sanitizeError.ts)移除查詢綁定值和資料列值。[瀏覽器 PostHog 設定](../lib/analytics/posthogPrivacy.ts)透過[網址清理函式](../lib/analytics/urlSanitizer.ts)遮罩事件中的網址，並關閉工作階段重播。兩套 SDK 都以[正式部署](../lib/deployEnv.ts)為發送條件。

The [Sentry scrubber](../lib/observability/sentryScrub.ts) sanitizes URLs, removes request cookies, headers and bodies and user IP addresses, and replaces invite and outing-share tokens in URLs with `:token`. The [database query layer](../lib/db/sanitizingQuery.ts) uses its [error sanitizer](../lib/db/sanitizeError.ts) to remove bound query values and row values. The [browser PostHog configuration](../lib/analytics/posthogPrivacy.ts) uses a [URL sanitizer](../lib/analytics/urlSanitizer.ts) on event URLs and disables session replay. Both SDKs gate sending on the [production deployment](../lib/deployEnv.ts).

失效的樣子是事件照常送出，網址卻未經遮罩（見 [Sentry 接線測試](../tests/sentry-scrub-wiring.test.ts)）。

In this failure mode, events still go out with unredacted URLs (see the [Sentry wiring test](../tests/sentry-scrub-wiring.test.ts)).

修改前請對照[觀測設計](superpowers/specs/observability-design.md)、[伺服器接線](../sentry.server.config.ts)、[瀏覽器接線](../instrumentation-client.ts)與 [PostHog 護欄測試](../tests/posthog-ledger-masking.test.tsx)。

Before making changes, review the [observability design](superpowers/specs/observability-design.md), the [server wiring](../sentry.server.config.ts), the [browser wiring](../instrumentation-client.ts), and the [PostHog guardrail tests](../tests/posthog-ledger-masking.test.tsx).

### 管理端與資料匯出 / Operations access and data export

App 目前沒有供營運人員使用的網頁管理介面。

The app currently has no web admin console for operators.

[排程推播函式](../supabase/functions/send-recurring-push/index.ts)先[驗證呼叫者](../supabase/functions/send-recurring-push/callerAuth.ts)，驗證未通過就拒絕。[交易匯出](../app/api/export/transactions/route.ts)也先確認登入者，再依該使用者可回看的帳本章節決定[匯出範圍](../lib/db/queries/export.ts)。修改前請讀這兩處的存取檢查與[匯出設計](superpowers/specs/csv-export-design.md)。資料庫、部署、監測等第三方管理介面的權限由 repo 外管理。

The [scheduled push function](../supabase/functions/send-recurring-push/index.ts) [verifies its caller](../supabase/functions/send-recurring-push/callerAuth.ts) and rejects requests that fail verification. [Transaction export](../app/api/export/transactions/route.ts) checks who is signed in and [limits the export](../lib/db/queries/export.ts) to ledger chapters that person can look back at. Read both access checks and the [export design](superpowers/specs/csv-export-design.md) before making changes. Access to third-party database, hosting, and monitoring consoles is managed outside this repository.

## 不在意什麼 / What we do not treat as a security concern

**登出也能看到的公開靜態內容。** 首頁、搬遷說明與法律頁面的內容設計上公開。[代理路由](../proxy.ts)用 [`isPublicLocalizedPath()`](../lib/i18n/path.ts) 辨識公開語系路徑。邀請與出遊分享入口（`/invite/<token>`、`/<locale>/outing/<token>`、`/<locale>/outing/r/<id>`），以及需要登入的內容，仍須審查各自的存取規則。

**Static content visible while signed out.** The landing page, migration guides, and legal pages are public by design. The [proxy](../proxy.ts) uses [`isPublicLocalizedPath()`](../lib/i18n/path.ts) to identify localized public routes. Invite and outing-share entry points (`/invite/<token>`, `/<locale>/outing/<token>`, `/<locale>/outing/r/<id>`) and signed-in content still require review of their own access rules.

**登出後留在裝置上的一般偏好。** 包括[語系偏好](../lib/i18n/locales-meta.ts)、[時區偏好](../lib/today.ts)、記錄收合與顯示開關的[介面偏好 cookie](../lib/uiPrefsCookie.ts)，以及瀏覽器儲存中的[開場卡片](../app/onboarding/PhilosophyCards.tsx)已看過與[通知卡片][notice-card]已關閉旗標。這些值只記錄旗標與簡單偏好，不含金額、備註或帳本內容。可能含帳本頁面的離線瀏覽快取另有清理規則。登出流程會關閉離線瀏覽並執行清除。修改前請讀[離線瀏覽設計](superpowers/specs/offline-browsing-design.md#sign-out-flow登出刪除帳號)、[離線生命週期](../lib/offline/lifecycle.ts)與[清除程式](../lib/offline/swControl.ts)。

**Ordinary preferences that remain on the device after sign-out.** These include the [language preference](../lib/i18n/locales-meta.ts), the [time-zone preference](../lib/today.ts), [UI preference cookies](../lib/uiPrefsCookie.ts) for collapse and display toggles, and browser storage flags for seen [onboarding cards](../app/onboarding/PhilosophyCards.tsx) and dismissed [notice cards][notice-card]. These values hold only flags and simple preferences, with no amounts, notes, or ledger content. The offline browsing cache can contain ledger pages and has its own cleanup rules. The sign-out flow turns off offline browsing and runs the cleanup. Before making changes, read the [offline browsing design](superpowers/specs/offline-browsing-design.md#sign-out-flow登出刪除帳號), the [offline lifecycle](../lib/offline/lifecycle.ts), and the [cleanup code](../lib/offline/swControl.ts).

[notice-card]: <../app/(dashboard)/dashboard/_components/AndroidBetaInviteCard.tsx>

以上公開內容與一般偏好屬於設計上公開或風險低的範圍。維護者審查程式與 PR 時不為它們另加防護，也不當成安全缺陷處理。若你認為風險被低估，請依安全政策私下告知。

We treat this public content and these ordinary preferences as public by design or low risk. Maintainers review code and pull requests without requiring extra controls for them or treating them as security defects. If you think we have underestimated a risk, please tell us privately.

## 給維護者與 AI 助手 / For maintainers and AI assistants

改到「在意什麼」所列範圍，先讀[授權設計](superpowers/specs/authorization-design.md)與相關測試，再請未參與實作的 verifier 獨立驗證。只改到「不在意什麼」所列內容時，沿用現有做法，無須另加防護或另求安全批准。

For changes to an area we care about, read the [authorization design](superpowers/specs/authorization-design.md) and relevant tests, then get an independent verifier who did not implement the change. For changes limited to the low-risk items above, follow existing practice without adding controls or requesting separate security approval.

## 沒列出的問題 / Anything not listed

有未修項目請依[安全政策](../SECURITY.md#回報方式--how-to-report)私密回報。這也適用於本頁未列出的問題。

Please use the [security policy](../SECURITY.md#回報方式--how-to-report) to report unfixed issues privately, including issues this page does not list.
