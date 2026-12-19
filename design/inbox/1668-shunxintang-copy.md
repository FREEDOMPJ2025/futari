# #1668 順心堂口吻：四語對照表 v2.3（套用 kit 新版與 Una 規則後）

草稿：文案語系 Aria。zh-TW 是主稿；zh-CN／en／ja 是對應口吻的改寫，不是逐字翻。en／ja／zh-CN 待母語審閱（Grok）。這份只有文案，沒有改 code。

**版本：v2.3（2026-12-20）**。v2（commit `100c07793ae5691682b9685c4a59237fa0d41f3a`，2026-12-19）加上兩項 12-19 的補充（Una 的出場與驚嘆號規則、Ray 對敏感分類的決定，即 v2.1），再加上 Una 對 v2.1 的複核（v2.2），再加上 Ray 的敏感分類定案與 Daphne 對 v2.2 的五項結論（v2.3；見下面「補充」）。取代 v1（commit `7def01c`）。

| 基準 | 版本 |
|---|---|
| design kit（`FREEDOMPJ2025/the-mild-bunch-kit`）main | `04505930effaa8029e84f9f3058061d0c11aef15`（2026-12-14 20:58 +0800）。2026-12-19、12-20 兩次查 GitHub，main 仍是這個 commit，查不到 12-17、12-18 的新 commit；若 Ray 之後推上去，再補差異 |
| futari main | `49bfa7d34e8c437c14991d292dbc32b57bd39d5f`（2026-12-10） |
| v1 | `7def01ceab68fac18495a847ff3496f338ce333e`（PR #1976 前一版） |
| v2 | `100c07793ae5691682b9685c4a59237fa0d41f3a`（2026-12-19，套用 9 項決定） |
| v2.1 | `3012427b673a28d3d9184cdcce52e8194ba58328`（2026-12-20，加 Una 的出場與驚嘆號規則、Ray 的敏感分類決定） |
| v2.2 | `b9db84c6f441d16c4408c320b550b71717a24123`（2026-12-20，Una 對 v2.1 的複核） |
| v2.3 | 本檔（2026-12-20，Ray 的敏感分類定案、Daphne 對 v2.2 的五項結論；commit 見 PR #1976） |

**Ray 2026-12-19 的 9 項決定**（原話與全文：[#1658 留言](https://github.com/FREEDOMPJ2025/futari/issues/1658#issuecomment-7869761744)；原話「1. A 2. A 3. B 4. C (作開啟音效) 5. B 6. B 可以 7. 照用 8. 可以 android 跟 ios 都送 9. 先排時間送 testfilght 讓他檢視」）在這份表怎麼用：

| # | 決定 | 這份表怎麼套用 |
|---|---|---|
| 1A | en 名字照 kit：The Mild Bunch／Frankie／Corners／Snacks／A Mild Bunch Production／Meet the Bunch | B1、B2、M1、M5、M9 等 en 欄全改。舊拼音名作廢（舊拼法列在 PR #1976 留言，給 Dev 搜 code 用）。zh-CN、ja 照 #1658 不變 |
| 2A | 堂規＝「帳可以算清楚，人不用計較。」 | B4、B5、B6、A11 定稿 |
| 3B | 三兄弟的台詞照 kit：驚嘆號、縮寫都可以 | **只限阿正的台詞**（§3b、§6、P4～P6 有「說話」欄的列），**而且 `！` 只在 Una 規則列的畫面**（§0、§6 規則）；角頭、阿和（Corners、Snacks）不用。一般 UI 字串仍不用 `!`／`！` |
| 4C | 不做背景音樂；做開啟（開場）音效 | 不翻「背景音樂」。音效開關的字待 #1664（A14、SC2）。開啟音效還沒進任何使用者看得到的 build，表裡不寫「音效已上線」 |
| 5B | 首頁右上「＋」加一張大的「記一筆」卡 | 不在這份表（#1670／設計）；表內沒有對應字串 |
| 6B | 商店名改系列格式 | 見 #1670 留言（不在這份表） |
| 7 | 詞彙表照 Aria 草稿 | §1：擔當 The Logger／The Gatekeeper／The Peacemaker；稱呼「你們／you two」；About 卡用「怎麼用」；ja 出品方寫 Kind of Lab；Aibutsu 首次出現加說明 |
| 8A | 網頁 2027-01-31 前上線；原生改版（#1670＋觸覺）隨 2/26 送審，iOS、Android 都送 | 這份表只是文案，不排時程 |
| 9 | 先送 TestFlight 給 Shane 看 | 第 4、6 項在 Shane 看過之前照 Ray 的選擇 |

**補充**（U1、U2 是 12-19，v2.1 加進來；U3 是 12-20，v2.2 加進來；U4、U5 是 12-20，v2.3 加進來；同一件事，沒有另開票）：

| 補 | 內容 | 這份表怎麼套用 |
|---|---|---|
| U1 | Una 的出場與驚嘆號規則（[#1658 留言](https://github.com/FREEDOMPJ2025/futari/issues/1658#issuecomment-7869914064)，以 Una 原文為準）。Ray 的 3B 不變，用法收窄：`！` 只給阿正、只在列出的畫面；結算、月回顧、守護用句號；欠款、刪除、錯誤、付費、伴侶動態三兄弟不出場；一畫面至多 1 句（v2.2 起「一畫面」改用 Una 複核的定義，見 §0），不與金額同行 | §0、§6 規則、§8、§10。三張台詞表加「畫面類型」欄。這一輪改了哪些列見 §11 |
| U2 | **已決定（#1658 7869961923）**：Ray 2026-12-19 原話「2. A」（題號是 Una 規則那一輪的第 2 題，不是上面九項決定的第 2 項）。決定：敏感分類的紀錄，三兄弟不出台詞（採 Una 建議）。名單 Ray 12-20 又定了：**敏感分類只有 `health`（醫療）**（見 U4） | §6 規則寫「敏感分類的紀錄：三兄弟不出台詞」，是 L3a～c 的出現條件；名單見 §6、§9 |
| U3 | Una 對 v2.1 的複核（[#1976 結論留言](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870434515)，以 Una 原文為準）：L3 的出現條件、敏感分類與樣式，L6 位置，L7a／L7b，台詞畫面名單，landing P4～P6，關於頁與介紹頁，「一畫面」的定義 | §0、§1、§6～§11。這一輪改了哪些列見 §11 |
| U4 | **已決定**（[#1976 留言 7870889480](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870889480)，專案經理 Paula 記錄的 `## 決定`）：Ray 2026-12-20 原話「醫療就好」。我的理解：敏感分類（不出角色台詞）**只有 `health`（醫療）**；`financial`、收入的 `claim` 不列入；`other`、`housing` 也不排除；`settle`（還款）照 v2.2 本來就不出 L3，程式仍要明確排除。範圍：PR #1976 文案規則「敏感分類」與 L3 條件；#1658 的規格同步由 Paula 處理，這份檔案不動 #1658 | §6 規則、§8、L3a 的條件、§9 的決定表。這一項已不在待 Ray 的清單裡 |
| U5 | Daphne 對 v2.2 的五項結論（[#1976 結論留言](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)，審的是 v2.2 `b9db84c6…`，以 Daphne 原文為準）：L3 toast 的樣式與時間、5B 首頁大卡的位置、L6 的位置、L7a／L7b、landing 選 A，加一份驗收清單。她那句「敏感分類待 Ray 的項目照 v2.2」已被 U4 取代 | §6 規則、§7、§9、§10、新的 §12 驗收。這一輪改了哪些列見 §11 |

## 0. 怎麼讀

**狀態欄**（每一列都有）

| 狀態 | 意思 |
|---|---|
| 沿用 | 這一列四語都沒有改字。若「畫面／key」寫「v1 待 Ray」，是 v1 等 Ray 決定、這次定稿 |
| 已改 | v2 有改字。**「v1 現行字」欄**列出改前的字（只列有變的語言） |
| 待確認 | 還不能定稿，原因寫在欄裡 |
| 2.0 不上 | 字已寫好，但 2.0 先不上（Daphne 已對過版面，結論是不放進 2.0）；字留在表裡不刪。P5、P6 用這個狀態；landing 若要介紹齊三位，才評估選項 B（§7） |
| 建議作廢 | Daphne 建議作廢；2.0 不上，字先留在表裡。L7a 用這個狀態 |
| 2.0 不上；2.1 候選，待 Ray 評估 | 2.0 不上；Daphne 建議 Ray 在 2.1 評估。L7b 用這個狀態，見 §9 最後一項 |
| 作廢 | 不用了 |
| 新增 | 只用在 §5b（v1 沒有的設定卡段落） |

**區域標記**（對應 #1658 第 9 項「幽默的界線」）

| 標記 | 意思 |
|---|---|
| 輕鬆 | 可以有台式幽默 |
| 溫和 | 結算與月回顧：只寫好話，不開玩笑 |
| **正經** | 欠款、刪除、退出帳本、錯誤／同步失敗、付費：照原字，不加角色台詞，不開玩笑。完整清單見 §8 |
| 中性 | 一般功能字：不加台詞，維持簡潔 |

**台詞列與一般 UI 字串**

- 有「說話」欄的表是**三兄弟的台詞**（§3b、§6、P4～P6）：照 kit 的口吻寫，可以有縮寫。**驚嘆號有條件**：只有阿正可以用，一句最多一個（不用「！！」「？！」），而且只在「畫面類型」欄寫的那幾種畫面（Una 規則列的五類：空狀態、第一筆提示卡、記好一筆 toast、介紹頁、關於頁）；角頭、阿和不用。「kit 出處」寫「逐字」就是 kit 原句；寫「仿」是照 kit 的句型與口頭禪延伸；寫「無」是 kit 沒有，Aria 依角色感覺寫。**ja：kit 無 ja 規則**，Aria 依角色感覺寫（阿正短句，可帶 `！`，限列出的畫面；角頭句號與停頓；阿和重複與「〜ね」）。
- 每筆台詞多一欄「畫面類型」：用來檢查三件事：`！` 只在列出的畫面、一個畫面至多 1 句（「一畫面」怎麼算，見下面）、台詞不與金額同行（§10 用腳本自查）。畫面類型寫「Una 沒列」的，見 §9。
- 沒有「說話」欄的表是一般 UI 字串：**不能出現 `!`／`！`**（§10 用腳本自查）。
- 每一列台詞都寫了畫面 key 與區域。正經區不放台詞。

**「一畫面」怎麼算**（Una 對 v2.1 的複核；v2.2 起照這個定義）

「一畫面」指手機 375×667 的可視範圍，不是整個路由。台詞分兩種，算法不同：

| 種類 | 哪些列 | 「一畫面」的算法 |
|---|---|---|
| 回應台詞：使用者做完一件事之後才說 | L1～L9 | 捲到任何位置，可視範圍裡最多 1 句，只露出一部分也算；一個頁面同一時間只掛 1 句。輪流的句子（L3a～c、L7a～b）一次只出 1 句 |
| 自我介紹：成員卡、介紹頁 | M3、M7、M11（關於頁）；M4、M8、M12（介紹頁） | 不受「一畫面一句」限制，但要集中：三兄弟的介紹放在同一個「堂口成員」區塊，整塊算 1 個閱讀重點，最多 3 段，一人一段；介紹頁一頁一人；介紹不拆開、不散在不同的功能區塊裡 |

理由：Futari 的畫面大多有數字，台詞是點綴，一次只讓一個角色開口，數字才會一直是畫面上最醒目的東西；kit 也寫「一個畫面最多三個閱讀重點」（`README.md:182`）；用可視範圍判斷，Dev 和 QA 拿手機捲一次就能驗。**驚嘆號的規則（只給阿正、只在列出的畫面）兩種台詞都適用。**

**key 欄**：有現成 key 的寫現成 key。「（新）」是目前沒有的 key，名稱只是建議，Dev 可改。

**本批範圍**：品牌核心、三兄弟、介紹頁、關於頁與選單、情感節點台詞、landing 與登入頁，加 §5b 設定卡。
**本批不動**：`signIn.about`（作者自述）、`useCase`、`migrate`、`seo`、`quiz`、`featureOuting`、`featureShortcuts`、`privacyPage`、`termsPage`、`trust`、JSON-LD。理由：這些是搜尋語意、隱私與信任宣稱或作者自述，不是順心堂口吻的範圍。要動的話另開一批。

## 1. 四語規則（詞彙表）

| | zh-TW | zh-CN | en | ja |
|---|---|---|---|---|
| 口吻 | 台灣口語，溫馨，帶一點台式幹話 | 一樣口語、一樣溫暖，用大陸日常說法；不硬搬台式幹話，不用網路梗 | 朋友間的輕鬆短句；幽默在用詞，不靠諧音 | 以です・ます為底；角色台詞可用「〜ね」「〜よ」；不直譯中文語助詞 |
| 團名 | 順心堂 | 顺心堂 | The Mild Bunch | 順心堂（シュンシンタン），第一次出現加讀音 |
| 出品 | 順心堂出品 | 顺心堂出品 | A Mild Bunch Production | 順心堂 制作 |
| 出品方 | 有種實驗室 | 有种实验室 | Kind of Lab | Kind of Lab（不翻） |
| 標語 | Kind of wisdom, kind of love.（四語都不翻） | 同左 | 同左 | 同左 |
| 阿正 | 阿正 | 阿正 | Frankie | 阿正（アージェン） |
| 角頭 | 角頭 | 角头 | Corners | 角頭（ジャオトウ） |
| 阿和 | 阿和 | 阿和 | Snacks | 阿和（アーフー） |
| 擔當 | 記帳衝鋒／把關擔當／和事佬 | 记账打头阵／负责把关／和事佬 | The Logger／The Gatekeeper／The Peacemaker | 記録の一番乗り／見張り役／まとめ役 |
| 堂口成員（卡片標題） | 堂口成員 | 堂口成员 | Meet the Bunch | 堂のなかま |
| 帳本 | 帳本 | 账本 | ledger | 家計簿 |
| 愛物 | 愛物 | 爱物 | Aibutsu（首次出現加說明：the things you love） | 愛物（首次出現加說明：大切なもの） |
| 稱呼（兩個人） | 你們 | 你们 | you two | ふたり |
| 標點 | 全形 | 全形 | 半形（新字串用直引號 `'`；沿用的舊字串保持原樣） | 全形，數字半形 |
| 不要 | 視頻、質量、下午好 | 台語詞直接搬；流行梗 | 直譯台式幹話；一般 UI 字串用感嘆號 | タメ口過頭；直譯語助詞；「二人」（統一寫「ふたり」） |

- **一般 UI 字串不用感嘆號**，不用「管理／追蹤／監控」（en manage／track／monitor，ja 管理／追跡／監視）。三兄弟的台詞是有條件的例外：只有阿正、只在列出的畫面（見 §0）。
- 日文名字加讀音：第一次出現用「阿正（アージェン）」；元件支援 ruby 的地方用 ruby，之後只寫漢字。讀音採國語。「阿和」讀成アーフー，避開「アホ」。每個畫面第一次出現的名字都加讀音。
- 三兄弟稱呼使用者：kit 的阿正叫「老大／Boss」、角頭叫「堂主／Chief」、阿和叫「你／buddy」（`Support/Persona.swift:196–199`、`TheMildBunch.md:64`）。Futari 是兩個人用，台詞裡稱呼用得很節制（一則最多一次），**要不要保留，請 Una 對畫面看**（見 PR 留言）。
- 一個畫面最多一句**回應台詞**（「一畫面」＝375×667 的可視範圍，算法見 §0）；自我介紹（關於頁、介紹頁）集中在一個區塊，不受這條限制；正經區的畫面不放角色台詞；同一句口頭禪不連續出現；**帳旁邊不吵**（#1658 第 9 項）：金額、欠款同框的畫面不放台詞；台詞不與金額同一行（Una 規則）。
- 不斷定使用者的狀態（kit `人設.md:215`、`PersonaEN.swift` neverAssume）：不寫「今天辛苦了／你一定很累／Long day.」。可以問，不能斷定。

## 2. 品牌核心

| # | 狀態 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|
| B1 | 已改 | `shunxintang.gangName`（新）About、介紹頁、登入頁首次出現 | 順心堂 | 顺心堂 | The Mild Bunch | 順心堂（シュンシンタン） | 中性 | en：〔舊拼音團名〕 |
| B2 | 已改 | `shunxintang.madeBy`（新）About 主視覺名牌、landing 名牌、登入頁底 | 順心堂出品 | 顺心堂出品 | A Mild Bunch Production | 順心堂 制作 | 中性 | en：Made by 〔舊拼音團名〕 |
| B3 | 已改 | `shunxintang.motto`（新）About 主視覺副標、介紹頁第一頁。zh-TW 已定案（#1658 第 1 項） | 陪兩個人一起把家裡的帳記下來、分清楚、回頭看。 | 陪两个人一起把家里的账记下来、分清楚、回头看。 | Here to help two people write the household books, split them clearly, and look back together. | ふたりの家計を一緒に書きとめて、きちんと分けて、振り返る。そのそばにいます。 | 中性 | en：Here for two people writing down the household money, splitting it clearly, and looking back together.（Grok 12-10 建議，採用） |
| B4 | 沿用 | `shunxintang.rule.heading`（新）About 規則一條的標題。v1 待 Ray；12-19 決定 2A 定稿 | 堂規只有一條 | 堂规只有一条 | One house rule | 堂のきまりは、ひとつだけ | 溫和 | 同 v1 |
| B5 | 已改 | `shunxintang.rule.body`（新）About 堂規。**2A 定稿**：zh-TW 就是 Ray 選的這一句 | 帳可以算清楚，人不用計較。 | 账可以算清楚，人不用计较。 | The books can be exact. You two don't have to keep score. | お金はきっちり計算しても、ふたりは気にし合わなくていい。 | 溫和 | ja：お金はきっちり数えても、ふたりは数え合わなくていい。（Grok 12-10 建議，採用）。zh-TW、zh-CN、en 同 v1 |
| B6 | 沿用 | `shunxintang.rule.note`（新）堂規下方一行（選用；kit 原則「最後拍板的永遠是使用者」）。v1 待 Ray；12-19 決定 2A 定稿 | 最後拍板的，永遠是你們。 | 最后拍板的，永远是你们。 | You two always have the last word. | 最後に決めるのは、いつもふたりです。 | 溫和 | 同 v1 |

## 3. 三兄弟：名字、擔當、介紹、口頭禪

分工照 #1658 第 2 項：阿正記帳；角頭把關、對帳、結算、保單；阿和調解、分攤結算。

### 3a. 名字與擔當（一般 UI 字串，不用 `!`）

| # | 狀態 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|
| M1 | 已改 | `shunxintang.members.zheng.name` 名牌、泡泡 | 阿正 | 阿正 | Frankie | 阿正（アージェン） | 中性 | en：〔舊拼音：阿正〕 |
| M2 | 已改 | `shunxintang.members.zheng.role` 名牌旁的小標 | 記帳衝鋒 | 记账打头阵 | The Logger | 記録の一番乗り | 中性 | zh-CN：记账冲锋（Grok 建議，採用）；en：First to log |
| M5 | 已改 | `shunxintang.members.jiaotou.name` | 角頭 | 角头 | Corners | 角頭（ジャオトウ） | 中性 | en：〔舊拼音：角頭〕 |
| M6 | 已改 | `shunxintang.members.jiaotou.role` | 把關擔當 | 负责把关 | The Gatekeeper | 見張り役 | 中性 | zh-CN：把关担当（Grok 建議，採用）；en：Keeps watch |
| M9 | 已改 | `shunxintang.members.he.name` | 阿和 | 阿和 | Snacks | 阿和（アーフー） | 中性 | en：〔舊拼音：阿和〕 |
| M10 | 已改 | `shunxintang.members.he.role` | 和事佬 | 和事佬 | The Peacemaker | まとめ役 | 中性 | en：Peacemaker |

### 3b. 三兄弟的介紹與口頭禪（台詞）

介紹用 kit 的兩行格式：第一行是特質，第二行是本人的話（`Story.swift:85–87`、`:94–96`）。

| # | 狀態 | 說話 | 畫面類型 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | kit 出處 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M3 | 已改 | 阿正 | 關於頁 | `shunxintang.members.zheng.intro` About 卡片 | 個性直，手比腦袋快。<br>你才說要記，我已經記好了！ | 性子直，手比脑袋快。<br>你刚说要记，我已经记好了！ | All heart, hands faster than head.<br>Say "log it" and it's already logged. Relax, I got your back! | まっすぐな性格で、頭より手が先に動くタイプ。<br>「記録して」と言う前に、もう記録したよ！ | 輕鬆 | 仿 `Story.swift:85`、`:94` 的兩行格式；"All heart, zero plan." 逐字 `Story.swift:94`；"Relax, I got your back!" 逐字 `TheMildBunch.md:82`；「免驚，有我在」見 `人設.md:275` | zh-TW：個性直、手比腦袋快。你才說要記，這筆已經記好了。（旁白，無驚嘆號） |
| M4 | 已改 | 阿正 | 介紹頁第 2 頁 | `shunxintang.members.zheng.catchphrase` 介紹頁泡泡 | 老大你講，我來記！ | 老大你说，我来记！ | Say less, Boss. I'm logging it! | 言ってくれたら、すぐ記録するよ！ | 輕鬆 | 仿 `人設.md:278`「老大你講，我做。」；"Say less, Boss." 逐字 `TheMildBunch.md:81` | zh-TW：先記再說，不用想太多。en：Log it first. Think later. |
| M7 | 已改 | 角頭 | 關於頁 | `shunxintang.members.jiaotou.intro` About 卡片 | 話不多、眼很利。<br>帳對不對、保單顧得好不好，都看在眼裡。 | 话不多，眼很利。<br>账对不对、保单有没有照看好，都看在眼里。 | Doesn't say much. Sees everything.<br>Whether the books add up and the policies are looked after, nothing gets past him. | 口数は少なく、目はするどい。<br>家計簿が合っているか、保険がきちんと守られているか、ぜんぶ見ています。 | 輕鬆 | 仿 `Story.swift:86`、`:95`（"Doesn't say much. Sees everything." 逐字 `Story.swift:95`；zh「話不多、眼很利。」逐字 `Story.swift:86`）。角頭沒有驚嘆號 | en：Few words, sharp eyes. Whether the books add up and the policies are looked after, nothing gets past.（只改 en，並改成 kit 兩行格式；zh-TW、zh-CN、ja 字同 v1，只加換行） |
| M8 | 已改 | 角頭 | 介紹頁第 3 頁 | `shunxintang.members.jiaotou.catchphrase` | 這筆，看到了。 | 这笔，看到了。 | Noted. I've seen this one. | この一件、見ておいた。 | 輕鬆 | 逐字 `人設.md:305`「看到了。」；"Noted." 逐字 `TheMildBunch.md:102`。ja 無 kit 規則，同 v1 | zh-TW：這筆，我看過了。zh-CN：这笔，我看过了。en：I've looked at this one. |
| M11 | 已改 | 阿和 | 關於頁 | `shunxintang.members.he.intro` About 卡片 | 堂口的和事佬，最會照顧人。<br>好啦好啦，先吃飽，我們再慢慢算。 | 堂口的和事佬，最会照顾人。<br>好啦好啦，先吃饱，我们再慢慢算。 | The peacemaker. The snack guy.<br>Okay okay okay. Snacks first, then we'll work it out. | 堂のなかのまとめ役で、いちばんの世話焼き。<br>まあまあ、まずは食べてから、ゆっくりいこうね。 | 溫和 | 仿 `Story.swift:87`、`:96` 的兩行格式；"The peacemaker. The snack guy." 逐字 `Story.swift:96`；"Okay okay okay. Snacks first, feelings second." 改編自 `TheMildBunch.md:127`；「好啦好啦，先吃飽再說。」逐字 `人設.md:337` 的前半 | zh-TW：堂口的和事佬，最會陪人。分帳、結算的時候，負責把話講好聽。en：The crew's peacemaker and the best company around. When it's time to split or settle, 〔舊拼音：阿和〕 keeps it kind. |
| M12 | 已改 | 阿和 | 介紹頁第 4 頁 | `shunxintang.members.he.catchphrase` 只用在介紹頁第 4 頁；**不放在結算完成與顯示欠款金額的畫面**（結算完成用 L7） | 沒事沒事，我們慢慢算。 | 没事没事，我们慢慢算。 | Okay okay. No rush. We'll work it out. | だいじょうぶ、だいじょうぶ。ゆっくりいこうね。 | 溫和 | 仿 `人設.md:338`「沒事沒事，小事啦。」與 `TheMildBunch.md:127–128` 的疊字句型 | en：No worries. We'll work it out, no rush. ja：だいじょうぶ、ゆっくり数えよう。（zh-TW、zh-CN 同 v1） |

## 4. 開場與介紹頁

kit 的開場：三兄弟依序彈出、一起跳一下，下方是品牌字標「順心堂」與「The Mild Bunch」，約 2 秒淡出；不放 App 名稱（`README.md:138`、`品牌策略.md:102`）。

**開場沒有台詞**：kit 的開場畫面（`Templates/SplashView.swift:35`、`:38`）只有兩個品牌字標（`Text(primaryBrand)`、`Text(secondaryBrand)`），沒有任何一句話，所以不是台詞的「畫面類型」。Una 規則原本把開場列進可以用 `！` 的畫面，她複核後更正，從名單刪掉（[#1976 留言](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870434515)）。下面的 S1 只是朗讀標籤，不是台詞。

| # | 狀態 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|
| S1 | 待確認 | `shunxintang.splash.a11yLabel`（新）開場的朗讀標籤。**待確認：** v1 寫「開場沒有字」，kit 的開場有品牌字標、沒有 App 名；Futari 的開場畫面到底顯示什麼，要 Una／Daphne 對畫面。畫面確認前，標籤先用「團名＋Futari」，en 配合商店名的冒號格式 | 順心堂 Futari | 顺心堂 Futari | The Mild Bunch: Futari | 順心堂 Futari | 中性 | en：〔舊拼音團名〕 Futari |

介紹頁是五頁：第一頁、三兄弟各一頁、結尾頁。每頁最多三個閱讀重點（名牌、口頭禪泡泡、一句話）。**每頁的一句話都沿用現有 `onboarding.cards` 的字，四語不改**（en 的彎引號 `’` 是現有字，不動）。

| # | 狀態 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|
| O0a | 沿用 | 第 1 頁標題 `onboarding.pages[0].title`（新）。沿用 landing 的主標 | 兩個人，一本帳。 | 两个人，一本账。 | Two of you, one ledger. | ふたりで、ひとつの家計簿。 | 輕鬆 | 同 v1 |
| O0b | 已改 | 第 1 頁內文 `onboarding.pages[0].body`（新） | 順心堂三兄弟開了一攤 Futari，<br>陪兩個人一起把家裡的帳記下來、分清楚、回頭看。 | 顺心堂三兄弟摆了个小摊，叫 Futari，<br>陪两个人一起把家里的账记下来、分清楚、回头看。 | The three brothers of The Mild Bunch opened a little stall called Futari.<br>Here to help two people write the household books, split them clearly, and look back together. | 順心堂（シュンシンタン）の三兄弟が、Futari という小さな店を開きました。<br>ふたりの家計を一緒に書きとめて、きちんと分けて、振り返る。そのそばにいます。 | 輕鬆 | zh-CN：顺心堂三兄弟开了一摊 Futari（Grok 建議，採用）；en：〔舊拼音團名〕's three brothers opened a little stall called Futari. … ；ja：順心堂の三兄弟が…（沒有讀音） |
| O1 | 已改 | 第 2 頁（阿正）小標 `onboarding.pages[1].eyebrow`（新）。名字用 M1，泡泡用 M4 | 順心堂・記帳衝鋒 | 顺心堂・记账打头阵 | The Mild Bunch · The Logger | 順心堂・記録の一番乗り | 中性 | zh-CN：顺心堂・记账冲锋；en：〔舊拼音團名〕 · First to log |
| O1b | 沿用 | 第 2 頁內文，沿用 `onboarding.cards[0].quote` | Futari 不會問，<br>誰花得比較多。 | Futari 不会问，<br>谁花得比较多。 | Futari won’t ask<br>who spent more. | Futari は、<br>どちらが多く使ったかを<br>聞きません。 | 輕鬆 | 同 v1 |
| O2 | 已改 | 第 3 頁（角頭）小標 `onboarding.pages[2].eyebrow`（新）。名字用 M5，泡泡用 M8 | 順心堂・把關擔當 | 顺心堂・负责把关 | The Mild Bunch · The Gatekeeper | 順心堂・見張り役 | 中性 | zh-CN：顺心堂・把关担当；en：〔舊拼音團名〕 · Keeps watch |
| O2b | 沿用 | 第 3 頁內文，沿用 `onboarding.cards[3].quote` | 保險不是費用 —<br>是和對方一起<br>守護的承諾。 | 保险不是开销 —<br>是和对方一起<br>守护的承诺。 | Insurance isn’t a cost —<br>it’s a promise you keep<br>with each other. | 保険は費用ではなく —<br>パートナーと一緒に<br>守る約束。 | 輕鬆 | 同 v1 |
| O3 | 已改 | 第 4 頁（阿和）小標 `onboarding.pages[3].eyebrow`（新）。名字用 M9，泡泡用 M12 | 順心堂・和事佬 | 顺心堂・和事佬 | The Mild Bunch · The Peacemaker | 順心堂・まとめ役 | 中性 | en：〔舊拼音團名〕 · Peacemaker |
| O3b | 沿用 | 第 4 頁內文，沿用 `onboarding.cards[1].quote` | 進到 Futari 的，<br>就是我們*共同的*。 | 进到 Futari 的，<br>就是我们*共同的*。 | What comes into Futari<br>is *ours*. | Futari に入ったものは、<br>ふたりの*共有のもの*。 | 輕鬆 | 同 v1 |
| O4a | 沿用 | 第 5 頁標題 `onboarding.pages[4].title`（新） | 三兄弟到齊了。 | 三兄弟到齐了。 | All three are here. | 三兄弟がそろいました。 | 輕鬆 | 同 v1 |
| O4b | 沿用 | 第 5 頁內文，沿用 `onboarding.cards[4].quote` | 準備好了嗎？<br>就從第一筆<br>慢慢開始。 | 准备好了吗？<br>就从第一笔<br>慢慢开始。 | Ready?<br>Start with the first entry,<br>one step at a time. | 準備はいいですか？<br>最初の1件から、<br>ゆっくり始めましょう。 | 輕鬆 | 同 v1 |
| O5 | 已改 | `onboarding.heading`（螢幕閱讀器用標題） | 認識順心堂三兄弟 | 认识顺心堂三兄弟 | Meet the Bunch | 順心堂の三兄弟をご紹介 | 中性 | en：Meet the three brothers of 〔舊拼音團名〕 |
| O6 | 沿用 | `onboarding.next` | 下一位 | 下一位 | Next | 次へ | 中性 | 同 v1 |

`onboarding.skip`、`onboarding.start`、`onboarding.progress` 沿用，不改。舊的第 3 張「薪水日」（`cards[2]`）在新介紹頁沒有位置，見 §9。

## 5. 關於頁與選單

| # | 狀態 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|
| A1 | 沿用 | `about.title`（新）頁標題 | 關於 Futari | 关于 Futari | About Futari | Futari について | 中性 | 同 v1 |
| A2 | 沿用 | 主視覺：App 名、B2 名牌、B3 副標 | 見 B2、B3 | 見 B2、B3 | See B2, B3 | See B2, B3 | 中性 | 同 v1（字隨 B2、B3 更新） |
| A3 | 沿用 | `about.what.heading`（新） | 這攤在做什麼？ | 这摊在做什么？ | What does this stall do? | この店は、何をする店？ | 輕鬆 | 同 v1 |
| A4 | 已改 | `about.what.body`（新） | 家裡的帳，是一筆一筆、一天一天累起來的。順心堂三兄弟開了這一攤，陪你們記下來、分清楚，再一起回頭看。 | 家里的账，是一笔一笔、一天一天累起来的。顺心堂三兄弟摆了这个小摊，陪你们记下来、分清楚，再一起回头看。 | Household money adds up one entry at a time, one day at a time. The three brothers of The Mild Bunch opened this stall to keep you two company while you write it down, split it clearly, and look back together. | 家計は、ひとつずつ、一日ずつ積み重なっていくもの。順心堂の三兄弟がこの店を開いたのは、ふたりが書きとめ、きちんと分け、一緒に振り返るのに付き合うためです。 | 輕鬆 | zh-CN：…顺心堂三兄弟开了这一摊…；en：The three brothers of 〔舊拼音團名〕 opened this stall to keep you company…；ja：順心堂の三兄弟は、ふたりが書きとめて、きちんと分けて、一緒に振り返るのに付き合うために、この店を開きました。（zh-CN、ja 為 Grok 建議，採用） |
| A5 | 已改 | `about.members.heading`（新）堂口成員 | 堂口成員 | 堂口成员 | Meet the Bunch | 堂のなかま | 中性 | en：The crew |
| A6 | 沿用 | 三張成員卡：名字、小標、介紹 | 見 M1、M2、M3、M5～M7、M9～M11 | 同左 | Same | Same | 輕鬆 | 同 v1（字隨 §3 更新） |
| A7 | 沿用 | `about.how.heading`（新）。「怎麼用」（決定 7）。kit 的卡片叫「怎麼玩？」，Futari 是記帳 App，不用「玩」 | 怎麼用 | 怎么用 | How it works | 使い方 | 中性 | 同 v1 |
| A8 | 沿用 | `about.how.step1.title／body`（新） | 記一筆<br>一杯咖啡、一頓晚餐都算數，先記下來就好。 | 记一笔<br>一杯咖啡、一顿晚餐都算数，先记下来就好。 | Log an entry<br>A coffee counts. So does a dinner. Just write it down. | ひとつ記録する<br>コーヒー一杯でも夕食でも大丈夫。まず書きとめれば、それで十分です。 | 輕鬆 | 同 v1 |
| A9 | 沿用 | `about.how.step2.title／body`（新） | 分清楚<br>怎麼分，你們說了算。算好的帳，兩個人都看得到。 | 分清楚<br>怎么分，你们说了算。算好的账，两个人都看得到。 | Split it clearly<br>How to split is up to the two of you. You both see where things stand. | きちんと分ける<br>分け方はふたりで決めて大丈夫。いまの状況は、ふたりとも見られます。 | 輕鬆 | 同 v1 |
| A10 | 沿用 | `about.how.step3.title／body`（新）。內文沿用 landing 現有句子，**與 P3 同字**。Grok 建議的 "Write it down day by day. Looking back will feel warm." 未採用：landing 副文凍結，兩處必須一致，要改就一起另開票 | 回頭看<br>日子一天天記下來，回頭看會很暖。 | 回头看<br>日子一天天记下来，回头看会很暖。 | Look back<br>Day by day, looking back will feel warm. | 振り返る<br>一日ずつ記していけば、振り返ったとき心が温かくなります。 | 輕鬆 | 同 v1 |
| A11 | 沿用 | 堂規區塊。v1 待 Ray；12-19 決定 2A 定稿 | 見 B4、B5、B6 | 見 B4、B5、B6 | See B4, B5, B6 | See B4, B5, B6 | 溫和 | 同 v1 |
| A12 | 沿用 | `menu.appearance`（新）左上選單。**計畫中，還沒上線**（現行 main 沒有這個選單，`grep` 查過） | 外觀 | 外观 | Appearance | 外観 | 中性 | 同 v1 |
| A13 | 沿用 | `menu.appearance.options`（新）。實際 UI 是三個分段按鈕，Dev 拆成三個字串。**計畫中，還沒上線**。kit 的 en 是 "Match System"（`Support/Appearance.swift:16–18`）；Futari 的 en 介面都用句首大寫，這裡維持 "Match system" | 跟隨系統／淺色／深色 | 跟随系统／浅色／深色 | Match system / Light / Dark | システムに合わせる／ライト／ダーク | 中性 | 同 v1 |
| A14 | 待確認 | `menu.sound`（新）。**待 #1664**：#1664 目前只有 Paula 的「## 決定」（4C：不做背景音樂、做開啟音效），沒有音效的具體提案，所以開關叫什麼不寫。開啟音效還沒進任何使用者看得到的 build，**不得寫「音效」的字串當成已有功能** | 待 #1664 | 待 #1664 | 待 #1664 | 待 #1664 | 中性 | 四語：音效／音效／Sound effects／効果音（v1 舊稿，v2 撤回） |
| A15 | 沿用 | `menu.replayIntro`（新）。**計畫中，還沒上線** | 重看介紹 | 重看介绍 | Replay the intro | 紹介をもう一度見る | 中性 | 同 v1 |
| A16 | 沿用 | `about.credit.tagline`（新）出品資訊。四語都不翻 | Kind of wisdom, kind of love. | Kind of wisdom, kind of love. | Kind of wisdom, kind of love. | Kind of wisdom, kind of love. | 中性 | 同 v1 |
| A17 | 已改 | `about.credit.lab`（新）出品方名稱。**12-19 決定 7：** zh-TW 有種實驗室，en、ja 寫 Kind of Lab，不翻。「有種智慧實驗室」是 v1 寫錯，只用在法律文件，不放 UI | 有種實驗室 | 有种实验室 | Kind of Lab | Kind of Lab | 中性 | zh-TW：有種智慧實驗室；zh-CN：有种智慧实验室；en：有種智慧實驗室 (pending)；ja：有種智慧實驗室（待定） |
| A18 | 沿用 | `about.version`（新） | 版本 {version} | 版本 {version} | Version {version} | バージョン {version} | 中性 | 同 v1 |

### 5b. 設定卡（新增段落）

kit 在 2026-12-12 把關於頁的「外觀與音效」卡改名為「設定」（commit `021eb37`；`README.md:166`、`Templates/AboutView.swift:12`、`:205–225`），規則：所有設定收在同一張卡，不為新設定另開卡片；統計放最後、前面一條分隔線。下表是 Futari 這張卡**可能有**的項目。**這張卡在 Futari 還沒有（計畫中，隨 2/26 原生送審）**，key 都是「建議」。

| # | 狀態 | 項目與建議 key | zh-TW | zh-CN | en | ja | 區 | kit 出處／備註 |
|---|---|---|---|---|---|---|---|---|
| SC0 | 新增 | 卡片標題 `about.settings.title`（建議） | 設定 | 设置 | Settings | 設定 | 中性 | `README.md:166`（「設定／Settings」）；`AboutView.swift:205` |
| SC1 | 新增 | 外觀（分段選單的標題）`about.settings.appearance`（建議）。與 A12 同字 | 外觀 | 外观 | Appearance | 外観 | 中性 | `AboutView.swift` 的 Picker「外觀」 |
| SC1a | 新增 | 外觀選項 `about.settings.appearance.system`（建議）。與 A13 同字 | 跟隨系統 | 跟随系统 | Match system | システムに合わせる | 中性 | `Support/Appearance.swift:16`（en 為 "Match System"） |
| SC1b | 新增 | 外觀選項 `about.settings.appearance.light`（建議） | 淺色 | 浅色 | Light | ライト | 中性 | `Support/Appearance.swift:17` |
| SC1c | 新增 | 外觀選項 `about.settings.appearance.dark`（建議） | 深色 | 深色 | Dark | ダーク | 中性 | `Support/Appearance.swift:18` |
| SC2 | 待確認 | 開啟音效開關 `about.settings.sound`（建議）。**待 #1664**：沒有具體提案，不寫字。kit 這個開關叫「音效」，但 Futari 4C 只做開啟音效，名稱要看 #1664 怎麼定 | 待 #1664 | 待 #1664 | 待 #1664 | 待 #1664 | 中性 | `AboutView.swift:218`（kit 的「音效」開關）；`SoundFX.swift`（kit 的音效有 click／open／finish／save／back／splash，Futari 只做 splash 類） |
| SC3 | 待確認 | 匿名使用統計 `about.settings.stats.title`（建議；kit 規定放最後、前面一條分隔線） | 匿名使用統計 | 匿名使用统计 | Anonymous usage stats | 匿名の利用統計 | 正經 | `使用統計.md:33–36`。**Futari 現在沒有這個開關，也沒有對應字串**；要不要做、後半句寫什麼（kit：「依 App 實際不收的東西調整」），要 Dev 對照 Futari 實際送出的資料，屬隱私宣稱，歸 §8 信任類，**後半句不寫** |

另外：

- **「背景音樂」不翻、不列**（12-19 決定 4C：不做背景音樂）。
- kit 的設定卡還可以放「提醒」「存檔類開關」（`README.md:166`）：Futari 查不到對應功能，不寫。
- 這張卡之外，kit 的關於頁底有「隱私權政策」「服務條款」兩個連結（commit `ffefb7b`；`README.md:176`）。Futari 現有字串已經是這些字，沿用：

| # | 狀態 | 項目 | zh-TW | zh-CN | en | ja | 區 | kit 出處／備註 |
|---|---|---|---|---|---|---|---|---|
| SC4 | 沿用 | 隱私權政策連結（現有 `privacyLink`） | 隱私權政策 | 隐私权政策 | Privacy Policy | プライバシーポリシー | 正經 | kit：頁底連結，Apple 審查 5.1.1(i) 要求 App 裡找得到 |
| SC5 | 沿用 | 服務條款連結（現有 `termsLink`） | 服務條款 | 服务条款 | Terms of Service | 利用規約 | 正經 | 同上 |

## 6. 三兄弟台詞：情感節點

每筆台詞標了說話的人。台詞只出現在這些時刻，其他畫面維持原字。

| # | 狀態 | 說話 | 畫面類型 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | kit 出處 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| L1a | 沿用 | —（畫面標題，不算台詞） | 空狀態（標題） | 帳本還沒有任何紀錄：`feed.noRecordsTitle` | 帳本還空空的 | 账本还空空的 | The ledger's still empty | まだ空っぽの家計簿です | 輕鬆 | 無。**v2.1：不再算台詞**：這是畫面現有的標題，空狀態的台詞只留 L1b 一句（Una 規則：一畫面至多 1 句） | 同 v1 |
| L1b | 已改 | 阿正 | 空狀態 | 同畫面 `feed.noRecordsHint`。按鈕 `feed.addFirst`「記第一筆」沿用 | 一杯咖啡、一頓晚餐都算數。衝啦，先記再說！ | 一杯咖啡、一顿晚餐都算数。冲啦，先记再说！ | A coffee counts. So does a dinner. New plan: no plan. Let's go. | コーヒー一杯でも夕食でも大丈夫。まず記録、考えるのはあとで！ | 輕鬆 | en 逐字 `TheMildBunch.md:83`；zh-TW 仿 `人設.md:274`「衝啦！」 | zh-TW：…先記再說，不用想太多。en：…Log it first, think later. |
| L2 | 已改 | 阿正 | 第一筆提示卡 | 第一筆提示卡 `firstRecordCard.headline`。**現有字串**，只統一 ja 的「二人」→「ふたり」（詞彙表） | 你們的第一筆。這是個開始，不是考試。 | 你们的第一笔。这是个开始，不是考试。 | Your first one together. This is a start, not a test. | ふたりの最初の一件。テストじゃなくて、始まりだよ。 | 輕鬆 | 無 | ja：二人の最初の一件。（其餘同 v1） |
| L3a | 已改 | 阿正 | 記好一筆 toast（副行） | 記完一筆後的 toast 副行（新）`shunxintang.lines.recorded[0]`。主行 `common.toast.recorded` 沿用。**不斷定使用者的狀態**（kit `人設.md:215`）。**出現條件：只在新增支出（AddSheet 新增）出現**；還款、收款、收入、編輯、待確認轉正都不出；敏感分類不出（**只有 `health`**，已決定：Ray 2026-12-20「醫療就好」，#1976 comment 7870889480；`settle` 明確排除；`financial`、`claim`、`other`、`housing` 不排除）。樣式、時間與播報見規則「跟金額的距離與 toast 樣式」（Daphne 已定）。**Dev：要有來源與分類才判斷得了，`MutatedInfo` 現在沒有**（見規則 L3） | 記好了！這筆我收著。 | 记好了！这笔我收着。 | Logged! I got this one. | 記録したよ！これは預かったからね。 | 輕鬆 | 仿 `TheMildBunch.md:159`（"Done! I'm getting chicken."）句型 | zh-TW：記好了，今天也辛苦了。zh-CN：记好了，今天也辛苦啦。en：Logged. Nice work today.（斷定使用者的狀態，違反 kit，撤回） |
| L3b | 已改 | 阿正 | 記好一筆 toast（副行） | `shunxintang.lines.recorded[1]`（新）。出現條件同 L3a：只在新增支出，要有來源與分類才判斷得了。**四語 12 句副行裡最長的一句**：en 42 字元（腳本量過；Daphne 的驗收要看英文 L3b） | 記好了。帳不會跑掉，免驚！ | 记好了。账不会跑，别怕！ | Logged! The numbers aren't going anywhere. | 記録したよ！数字は逃げないから。 | 輕鬆 | 「免驚」逐字 `人設.md:275`；其餘無 | zh-TW：記好了，帳不會跑掉。；v2：記好了！帳不會跑掉，免驚！（兩個 `！`，v2.1 減為一個） |
| L3c | 已改 | 阿正 | 記好一筆 toast（副行） | `shunxintang.lines.recorded[2]`（新）。出現條件同 L3a：只在新增支出，要有來源與分類才判斷得了 | 手快吧？記好了！ | 手快吧？记好了！ | Quick hands, right? Logged! | 手が早いでしょ？記録したよ！ | 輕鬆 | 無 | zh-TW：手快吧？記好了。 |
| L4 | 作廢 | 角頭 | —（作廢） | 載入中 `transactionFeed.loading`。這個字是交易列表底下「載入更多」**按鈕按下後的字**（`TransactionFeed.tsx:373`），在有金額的列表旁。**v2.1 作廢**：這不是 Una 規則列的任何一種畫面，台詞不放在有金額的列表；維持現有字「載入中…」 | — | — | — | — | — | v2 原句（作廢）：翻帳本中…／翻账本中…／Flipping through the ledger…／家計簿をめくっています…。要留的話請 Una 對畫面，見 §9 | 維持現有字 `transactionFeed.loading` |
| L5 | 已改 | 阿和 | 月回顧：空狀態 | 還沒有月回顧 `monthlyReview.index.emptyBody`。標題 `emptyHeading` 沿用 | 記滿一個月，回顧就會在這裡等你們喔。到時候，我們一起回頭看。 | 记满一个月，回顾就会在这里等你们哦。到时候，我们一起回头看。 | Okay okay, after a full month of records, the review shows up here. Then we look back together. | ひと月分の記録がたまると、ここに振り返りが届くよ。そのときは、一緒に見てみようね。 | 溫和 | 仿 `TheMildBunch.md:127`（"Okay okay okay."）與阿和的語助詞（`人設.md:337`） | zh-TW：記滿一個月，回顧就會出現在這裡。到時候，我們一起回頭看。ja：…みんなで見てみましょう。（Grok 建議，改「一緒に」） |
| L6 | 已改 | 阿和 | 月回顧：開頭 | `/review/[month]` 頁標題（h1）下方、卡片外的一句（新）`shunxintang.lines.reviewOpen`。**不放進 `CardCategory`**（那張卡有分類金額，`CardCategory.tsx:55`）。現在這頁沒有「全螢幕」（`ReviewClient.tsx:109` 是 h1，`:126-135` 是 `PartnerQuizCard`，`:139-144` 是 Carousel）。**位置已由 Daphne 定**（[#1976 7870814396](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)）：h1 後立即接這一句，與標題左緣對齊，同在標題區、在任何卡片外；順序是「月份 → L6 → 配對問答卡（有才顯示）→ 回顧輪播」。月回顧是溫和區：只寫好話 | 來，一起看看這個月。 | 来，一起看看这个月。 | Come on, let's look at this month together. | さあ、この一か月を一緒に見てみようね。 | 溫和 | 仿 `TheMildBunch.md:128`（Snacks 帶著大家一起） | zh-TW：這個月，我們一起走過來了。（斷定一個月的過程，改成邀請） |
| L7a | 建議作廢 | 阿和 | 結算完成 | 記錄完一筆還款或收款之後（新）`shunxintang.lines.settled[0]`。**不跟金額、欠款同框。Daphne 已判斷（[#1976 7870814396](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)）：2.0 兩句都不上，L7a 建議作廢**。理由：還款、收款共用帶金額的成功 toast（「已記錄 {amount}」，`SettlementForm.tsx:77`、`Dashboard.tsx:291-300`），首頁欠款卡也顯示餘額，打平仍顯示 0，現在沒有合規的位置。L7a 只在部分還款時出現（Una 原本就建議直接作廢），Daphne 也建議作廢：部分還款後仍有待處理的餘額。字先留在表裡 | 這筆記好了。帳又清楚了一點。 | 这笔记好了。账又清楚了一点。 | Got it written down. The books are a little clearer. | 記録したよ。家計簿、またすこしすっきりしたね。 | 溫和 | 無（依 `人設.md:215` 的「不斷定」改寫） | zh-TW：算清楚了，你們都辛苦了。en：All squared up. Well done, both of you.（斷定使用者的狀態，撤回）；v2：這筆記好了，謝謝你們一起算。（預設是兩個人一起算的，v2.1 改成只說帳） |
| L7b | 2.0 不上；2.1 候選，待 Ray 評估 | 阿和 | 結算完成 | `shunxintang.lines.settled[1]`（新）。**2.0 不上；2.1 候選，待 Ray 評估**（Daphne 的建議，[#1976 7870814396](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)）。2.1 的做法（Daphne）：由還款方或收款方主動送出、伺服器確認本筆使實際已入帳餘額歸零後，在操作者端出一個獨立、無金額的完成畫面，回帳本才看金額；兩邊角色用同一句；伴侶同步、部分還款、待確認投影、失敗、撤銷時都不觸發。這需要新增完成狀態（code，不在這份表）。「順心」的諧音，en 沒有對應，改寫成同樣的意思 | 帳算順了。 | 账算顺了。 | Books sorted. Smooth. | 家計簿、すっきり整ったね。 | 溫和 | 無 | zh-TW：帳清了，心也順了。（替使用者說「心順了」，撤回） |
| L8 | 已改 | 角頭 | 守護分頁（空狀態） | 守護分頁還沒有保單 `assets.tabEmpty.guardianHint`。功能說法沿用現有句，只加「角頭說」，不多承諾功能。愛物首次出現加說明 | 還沒有保單。角頭說，守護愛物的保障也可以一起記下。 | 还没有保单。角头说，守护爱物的保障也可以一起记下。 | No policies yet. Corners says the coverage that guards your Aibutsu (the things you love) can go here too. | まだ保険がありません。角頭は、大切なもの（愛物）を守る保障もここに記録できる、と言っています。 | 輕鬆 | 無 | en：〔舊拼音：角頭〕 says the coverage that guards your aibutsu can go here too.；ja：角頭いわく、愛物を守る保障も… |
| L9 | 沿用 | 阿和 | 建帳本後的邀請頁（Una 沒列） | 建好帳本、邀請對方的標題 `setup.invite.heading` | 帳本備好了，請對方進來坐 | 账本备好了，请对方进来坐 | The ledger's ready. Ask your partner to pull up a chair. | 家計簿の用意ができました。お相手をお迎えしましょう | 輕鬆 | 無 | 同 v1 |

台詞的使用規則（Una 規則 + Ray 12-19、12-20 的決定 + Una 12-20 的複核 + Daphne 12-20 的五項結論；來源見最上面的「補充」）：

- **誰能用 `！`**：只有阿正。一句最多一個，不用「！！」「？！」。en 同（Frankie 一句最多一個 `!`）。角頭（Corners）、阿和（Snacks）不用 `！`／`!`：角頭用句號與「…」，阿和用疊字與語助詞。
- **哪些畫面可以用 `！`**（阿正）：空狀態（L1）、第一筆提示卡（L2）、記好一筆 toast 的副行（L3）、介紹頁、關於頁。其他畫面一律句號。landing 的 P4～P6 不在 Una 的名單，不用 `！`（見 §7、§9）。
- **用句號的畫面**：結算完成（L7，只講溫和好話）、月回顧（L5、L6）、守護分頁與保單（L8，角頭）。溫和區只有好話，不開玩笑。
- **三兄弟不出場**：欠款卡、結算頁、還款與收款表單；刪除、離開帳本、刪除帳號；錯誤、同步失敗、離線；付費、打賞、保單續期和到期；伴侶動態提示與和伴侶有關的推播；日後的「提醒對方付款」。首頁大卡與右上「＋」是一般 UI，不用 `！`，也不放台詞。完整清單見 §8。
- **敏感分類的紀錄：三兄弟不出台詞。敏感分類只有 `health`（醫療）**。**已決定**：不出台詞，Ray 2026-12-19 原話「2. A」（#1658 7869961923）；名單，Ray 2026-12-20 原話「醫療就好」（PR #1976 comment 7870889480，專案經理 Paula 記錄的 `## 決定`）。L3a～c 在 `health` 分類的紀錄的 toast 上不出現。`financial`（金融）、收入的 `claim`（保險理賠）**不列入**；`other`（其他）、`housing`（居住）也**不排除**；其餘支出分類與收入分類同樣不列入。`settle`（還款）本來就不出（L3 只在新增支出出現；使用者選不到這個分類，`PICKABLE_CATEGORIES` 不含它），但程式要**明確排除**，不要靠碰巧。名單不再待決，結案記在 §9 的決定表。
- **數量**：回應台詞一個畫面（375×667 的可視範圍，算法見 §0）最多 1 句；自我介紹集中在一個區塊（見 §0）。畫面上已經有別的提示（錯誤、旅行、更新）時，台詞不出現。L3a～c、L7a～b 是輪流的句子，一次只出一句。
- **跟金額的距離與 toast 樣式（Daphne 定案，[#1976 7870814396](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)；樣式是她的範圍，這裡只記規格）**：台詞不與金額同一行，也不放進顯示金額的卡片。toast 裡金額是主行，台詞是副行，副行與最近的金額至少隔一行或 8pt。
  - 顏色與字級：主行用 `--on-fill`、`text-sm`；副行用 `text-xs`、`color-mix(in srgb, var(--on-fill) 75%, var(--ink))`。在現行可可墨底 `--ink: #3A2419`（futari main `49bfa7d` 的 `app/globals.css:12`；`--on-fill: #fff` 在 `:85`）上，主行 14.52:1，副行約 `#CEC8C6`、8.79:1，超過 [WCAG AA 4.5:1](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)。我用腳本重算過這兩個數字，一致（混色取整成 `#CEC8C6` 再算是 8.78:1）。順心堂 kit 的紙墨反轉配色，Daphne 試算副行 9.23:1／7.46:1（我沒有重算）；上線時仍要按實際淺深主題的底色重測。
  - 停留時間：有台詞 **5000 ms**，留時間從金額讀到副行並換行；四語最長的副行是 en L3b，**42 字元**（我量過 L3a～c 四語共 12 句，與 Daphne 寫的一致）；單行維持 **1500 ms**（現在記帳 toast 的值：`Dashboard.tsx:291-300`）。
  - 播報：持續掛載的 `role="status"`，禮貌播報（polite）主行與副行，焦點留在操作流程。
  - 出場：只讓合格的新增支出出場；首筆提示（L2 第一筆提示卡）同時出現時，首筆提示優先，toast 只留主行。
  - 位置：toast 在上方安全區與系統橫幅之下，與首頁大卡分開；若浮層會蓋住右上「＋」、金額或結算操作、或大卡，toast 改在頁首下方以正常流暫時佔位。
  - **給 Dev**：`components/Toast.tsx`（futari main `49bfa7d`）現在只能放一整段字串（`{toast}`，`:37`），`showToast(msg, durationMs = 2500)`（`:19`），整個元素在 `{toast && (` 裡條件掛載（`:30`），`role="status"` 與 `aria-live="polite"` 也在裡面（`:32`–`:33`）。要改成持續掛載的播報區域、能放主行與副行兩行、能指定停留時間。
- **L3**：三句輪流，不要每一筆都出現；建議第一筆、之後每隔幾筆才出現一次。**只在新增支出（AddSheet 新增）出現**；還款與收款（`SettlementSheet`）、收入（`IncomeSheet`）、編輯、待確認轉正都不出（`AddSheet.tsx:513` 的 `edit: isEdit || isPending` 已把待確認算成編輯），刪除的 toast 沒有台詞。**給 Dev**：支出、收入、還款都走同一個 `handleMutated`（`Dashboard.tsx:291-300`）、都顯示「已記錄 {amount}」，但 `MutatedInfo`（`Dashboard.tsx:50-55`）只有 `isFirstTransaction`、`savedAmount`、`edit`、`deleted`，沒有來源與分類；要加上才判斷得了，否則還款之後會跳出「記好了！這筆我收著。」。
- **不斷定使用者的狀態**（kit `人設.md:215`）：L3a、L7a 只說帳被怎麼處理了（記好了、收著、清楚了一點），不說使用者的感受或功勞。**不把過完一段時間當成就**（kit `人設.md:216`）：L6 只邀請一起看，不說「走過來了」。
- **5B 首頁大卡的位置（Daphne 定案）**：依 5B 與 #1665 已知共識，保留右上「＋」和首頁大卡。大卡在支出／收入切換與主摘要之後，緊接 `BalanceHero`（單人支出是 `SoloMonthHero`），在 `ContinuityRow`（月回顧／旅行）之前（futari main `49bfa7d` 的 `Dashboard.tsx`：`SoloMonthHero` `:347`、`BalanceHero` `:353`、`ContinuityRow` `:368`）。大卡跟頁面一起捲動，窄螢幕單欄滿寬、標籤可換行。大卡維持單純的新增入口：不放台詞，不用 `！`。大卡的字在 #1670／設計，不在這份表。
- 角色名牌與泡泡的位置、動態是 Daphne 的範圍，這裡只定字。

## 7. 品牌頁：landing 與登入頁

| # | 狀態 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|
| P1 | 已改 | `landing.madeBy`（新）主視覺旁的名牌，用 B2。ja 在 landing 上是第一次出現，加讀音 | 順心堂出品 | 顺心堂出品 | A Mild Bunch Production | 順心堂（シュンシンタン） 制作 | 中性 | en：Made by 〔舊拼音團名〕；ja：順心堂 制作 |
| P2 | 沿用 | `landing.heroKicker`、`landing.taglineHtml`。沿用，不改 | 兩個人，<br />一本帳。 | 两个人，<br />一本账。 | Two of you,<br />one ledger. | ふたりで、<br />ひとつの家計簿。 | 輕鬆 | 同 v1 |
| P3 | 沿用 | `landing.bodyHtml`。選項 A（v1 建議）：沿用，不改。理由：一句話是 About 與開場用；landing 副文的「伴侶與夫妻」是搜尋語意。與 A10 同字 | 為伴侶與夫妻設計的共同記帳。<br />日子一天天記下來，回頭看會很暖。 | 为伴侣与夫妻设计的共同记账。<br />日子一天天记下来，回头看会很暖。 | A shared ledger for partners and couples. Day by day, looking back will feel warm. | 夫婦・カップルのための共有家計簿。<br />一日ずつ記していけば、振り返ったとき心が温かくなります。 | 輕鬆 | 同 v1 |
| P3B | 作廢 | `landing.bodyHtml`。選項 B（換成一句話）：不用 | — | — | — | — | — | v1 選項 B 全文 |
| P7 | 已改 | `signIn.madeBy`（新）登入頁底，用 B2。`signIn.tagline` 沿用 | 順心堂出品 | 顺心堂出品 | A Mild Bunch Production | 順心堂 制作 | 中性 | en：Made by 〔舊拼音團名〕 |

landing 的 `f1Title`～`f4Body`、`cta`、`ctaHint`、`trust*`、`footerTrust`、`faq` 都沿用，不改。`f2`（我們的愛物）不加台詞。

landing 上的三兄弟一句話（台詞；ja 在每個畫面第一次出現名字時加讀音）。**v2.3：Daphne 選 A**（見表後的說明）：

| # | 狀態 | 說話 | 畫面類型 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | kit 出處 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P4 | 已改 | 阿正 | landing（Una 沒列） | `landing.f1Persona`（新）「雙人記帳」卡片（`FeatureEntry` 01）內文後的一行。**Daphne 選 A**（[#1976 7870814396](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)）：原樣接在 `FeatureEntry` 01 的內文後，只接 `landing.f1Persona`；手機單欄維持「功能 → 使用步驟」，桌面保留現有雙欄節奏。字用 M4，句尾改句號（landing 不在 Una 的 `！` 名單，見 §9） | 阿正：老大你講，我來記。 | 阿正：老大你说，我来记。 | Frankie: Say less, Boss. I'm logging it. | 阿正（アージェン）：言ってくれたら、すぐ記録するよ。 | 輕鬆 | 同 M4 | zh-TW：阿正：先記再說，不用想太多。en：〔舊拼音：阿正〕: Log it first. Think later.；v2：阿正：老大你講，我來記！／老大你说，我来记！／Frankie: Say less, Boss. I'm logging it!／…すぐ記録するよ！ |
| P5 | 2.0 不上 | 角頭 | landing（Una 沒列） | `landing.f3Persona`（新）「守護保險」卡片（`FeatureEntry` 03）下的一行。**Daphne 選 A：2.0 不上**，字留在表裡；Ray 若要在 landing 介紹齊三位，才評估 B（見下面的說明）。用 M8 | 角頭：這筆，看到了。 | 角头：这笔，看到了。 | Corners: Noted. I've seen this one. | 角頭（ジャオトウ）：この一件、見ておいた。 | 輕鬆 | 同 M8 | zh-TW：角頭：這筆，我看過了。en：〔舊拼音：角頭〕: I've looked at this one. |
| P6 | 2.0 不上 | 阿和 | landing（Una 沒列） | `landing.f4Persona`（新）「記帳統計」卡片（`FeatureEntry` 04）下的一行。**Daphne 選 A：2.0 不上**，字留在表裡；Ray 若要在 landing 介紹齊三位，才評估 B（見下面的說明）。用 M12 | 阿和：沒事沒事，我們慢慢算。 | 阿和：没事没事，我们慢慢算。 | Snacks: Okay okay. No rush. We'll work it out. | 阿和（アーフー）：だいじょうぶ、だいじょうぶ。ゆっくりいこうね。 | 溫和 | 同 M12 | en：〔舊拼音：阿和〕: No worries. We'll work it out, no rush. ja：阿和：だいじょうぶ、ゆっくり数えよう。 |

**當時為什麼要二選一**（v2.2 的問題；Daphne 已選 A）：現在三句分別掛在「雙人記帳」「守護保險」「記帳統計」三張功能卡下（`Landing.tsx:379-410`，`FeatureEntry` 01、03、04；手機上是單欄）。Una 估每段約 150～190 px（讀 class 估的，沒有實測）：P5、P6 只隔一段，一定同時出現，三句很可能同時在 375×667 的畫面上，違反「一畫面一句」；而且三個自我介紹散在三個功能說明裡，讀起來像三個人輪流插話。

| 選項 | 畫面 | 字 | 取捨 |
|---|---|---|---|
| **A（Daphne 已選）** | 只留一句：P4 掛在「雙人記帳」（`FeatureEntry` 01）下一行；功能卡 03、04 下面不放字 | P4（句號）。P5、P6 的字留在表裡，2.0 不上 | 改動最小：不加區塊、不加 key；任何捲動位置最多看到 1 句。缺點：landing 上只有阿正開口，看不出另外兩位是誰（landing 只有 P1 的「順心堂出品」名牌） |
| B（候選） | 三句收進一個「堂口成員」區塊，放在功能區之後、`StepsSection` 之前（`Landing.tsx:440`、`:444`；Daphne 的結論：加一個成員區與標題 key `landing.members.heading`，三句同區），比照關於頁；功能卡 01、03、04 下面不再掛字 | 區塊標題 `landing.members.heading`（新）：堂口成員／堂口成员／Meet the Bunch／堂のなかま（同 A5）。三列各一人一句：P4、P5、P6 的字原樣，不改 | 算 1 個閱讀重點、3 段、一人一段（§0 的自我介紹定義），三位都介紹到。缺點：多一個區塊和一個 key，要 Daphne 排版，工時比 A 多。**只在 Ray 要在 landing 介紹齊三位時才評估**，不是 2.0 的待辦 |

**選 A 的理由**：改動最小、不新增版面；任何位置最多 1 句；P4 在閱讀順序最前面，跟阿正的分工（記帳）最貼；P5、P6 的字留在表裡，之後選 B 可以直接放回去。P4 在兩個選項裡都維持句號（landing 不在 Una 的 `！` 名單）。位置與樣式 Daphne 已定（見 P4）；B 只在 Ray 要在 landing 介紹齊三位時才評估。

## 8. 正經區（#1658 第 9 項）

這些字串一律照原字，不加角色台詞，不開玩笑。這張表是「不要碰」的清單，套用順心堂口吻時請避開。

| 類別 | key（現有字串） | 處理 |
|---|---|---|
| 欠款 | `settlement.*`（我還多少？／記錄還款／記錄收款／金額不能超過欠款…）、`balanceHero.partnerOwesYou`／`youOwePartner`／`settleLabel`、`addSheet.statusPendingHint`、`landing.exampleCard*`（範例金額） | 照原字 |
| 刪除 | `common.deleteSoftDescription`、`common.toast.deleted`、`common.unsavedChanges.*`、`addSheet.deleteOne`／`deleteConfirmTitle`、`settlement.deleteOne`／`deleteConfirmTitle`、`deleteAccountButton.*`、`accountDeletionBanner.*`、`dashboard.shortcutPending.skipConfirm*` | 照原字 |
| 退出帳本 | `settings` 的「離開帳本」整段（`sectionTitle`／`leaveCta`／互換身份說明）、`postLeave.*`、`invite.soloLedgerNotice`、`invite.errors.alreadyInDuo`、`logoutButton.*` | 照原字 |
| 錯誤與同步失敗 | `errorPage.*`、`common.error`／`offlineError`、`signIn.authFailedNotice`／`appleFallbackHint`／`unreachableHint`、`invite.errors.*`、`errors.*`、`offlineBanner.*`、`offlinePage.*`、`nativeOfflinePage.*`、`notFoundPage.*`、`monthlyReview.errors.*`／`errorFooter`／`snapshotNotReady`、各表單的 `*.errors.*` | 照原字 |
| 付費 | `support.*`（請喝杯咖啡）、日後任何訂閱、購買、付費牆字串、`landing.faq` 的「要付費嗎？」答案 | 照原字 |
| 保單續期、到期、失效 | `assets.insuranceList.*` 與續期、失效的失敗訊息 | 照原字。這是我對「付費」的保守讀法，見 §9 |
| 伴侶動態 | `PartnerActivityToast`（`app/(dashboard)/layout.tsx:208`）、和伴侶有關的推播、日後的「提醒對方付款」 | 不出場、不加台詞（Una 規則）。字串由 Dev 套用時對照；我沒有逐條查 key |
| 首頁大卡與右上「＋」 | 5B 的「記一筆」大卡與「＋」 | 一般 UI：不用 `！`，不放台詞（Una 規則）。5B 的字在 #1670／設計，不在這份表 |
| 敏感分類的紀錄 | **只有 `health`**（已決定）分類的「記好一筆」toast（L3）；`settle` 明確排除 | 副行不出台詞（**已決定**：Ray 12-19「2. A」，#1658 7869961923；名單 Ray 12-20「醫療就好」，#1976 7870889480）。主行 `common.toast.recorded` 照原字 |
| 溫和區 | 結算完成（L7）、月回顧（L5、L6） | 只寫好話，不開玩笑 |

另外這幾組是信任或隱私宣稱，不在 Ray 的第 5 點之內，但理由是 claim-check，所以也不動：`trust.*`、`landing.trust*`、`privacyPage.*`、`termsPage.*`，以及設定卡的匿名使用統計後半句（SC3）。

12-19 決定 3B 與 Una 的出場規則都**不適用於這張表的任何一列**：這些畫面不放台詞，也不用 `！`。

## 9. 要 Ray 定的地方、已定的地方

**v1 的五題**

| v1 題 | 狀態 |
|---|---|
| 1. landing 副文（P3）A／B | Ray 沒有逐題回。照 v1 建議：**A 沿用**，P3B 作廢 |
| 2. 日文讀音：國語或日文音讀 | 12-19 決定 1A「zh-CN、ja 照 #1658 不變」：**國語讀音**維持 |
| 3. 出品方 en／ja 寫法 | 12-19 決定 7：**Kind of Lab**，不翻（A17） |
| 4. 舊的「薪水日」想法卡 | Ray 沒有逐題回。照預設：**不進介紹頁**，改放定期收入卡的說明，另開票 |
| 5. 「付費」的範圍（保單續期歸正經區） | Ray 沒有逐題回。照預設：**歸正經區** |

**已決定的（12-19 兩項補充；12-20 Una 的複核、Ray 的敏感分類定案、Daphne 的五項結論）**

| 項目 | 狀態 |
|---|---|
| 敏感分類的紀錄，三兄弟不出台詞 | **已決定（#1658 7869961923）**。Ray 原話「2. A」，採 Una 建議。寫在 §6 規則，是 L3a～c 的出現條件。名單 Ray 12-20 又定了，見下一列 |
| Una 規則：`！` 只給阿正且只在列出的畫面；結算、月回顧、守護用句號；不出場清單；一畫面至多 1 句；不與金額同行 | 照 Una 原文（#1658 7869914064）套用，見 §0、§6、§8、§10 |
| 關於頁與介紹頁算不算「一畫面一句」（v2.1 的待確認第 9 項） | **已結案**（Una 複核，[#1976 7870434515](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870434515)）：自我介紹集中在一個區塊，不受「一畫面一句」限制。關於頁三兄弟集中在「堂口成員」一個區塊（M3、M7、M11），算 1 個閱讀重點、最多 3 段、一人一段；介紹頁一頁一人（M4、M8、M12）；介紹不拆到各功能區塊。見 §0 |
| 敏感分類的名單（v2.2 的待確認第 5 項） | **已結案（Ray 2026-12-20）**。原話「醫療就好」（[#1976 7870889480](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870889480)，專案經理 Paula 記錄的 `## 決定`）。**敏感分類只有 `health`（醫療）**；`financial`、收入的 `claim` 不列入；`other`、`housing` 也不排除；`settle` 本來就不出 L3，程式仍要明確排除。寫在 §6 規則、§8、L3a 的條件。這一項已從待確認清單拿掉，不再待 Ray |
| L3 toast 的樣式與時間（v2.2 的待確認第 10 項前半） | **已結案（Daphne 第 1 項）**：規格在 §6 規則「跟金額的距離與 toast 樣式」：顏色與對比、5000 ms／1500 ms、`role="status"`、出場條件、位置 |
| 5B 首頁大卡與 toast 的相對位置（v2.2 的待確認第 10 項後半） | **已結案（Daphne 第 2 項）**：大卡在 `BalanceHero`（單人支出 `SoloMonthHero`）之後、`ContinuityRow` 之前；toast 與大卡分開。見 §6 規則 |
| L6 的位置（v2.2 的待確認第 11 項） | **已結案（Daphne 第 3 項）**：h1 後、與標題左緣對齊、卡片外；順序月份 → L6 → 配對問答卡 → 輪播。見 L6 那一列 |
| L7a、L7b（v2.2 的待確認第 12 項） | **已結案（Daphne 第 4 項）**：2.0 兩句都不上；L7a 建議作廢；L7b 是 2.1 候選，見下面待確認最後一項（待 Ray，不影響 2.0） |
| landing 的 P4～P6（v2.2 的待確認第 6 項） | **已結案（Daphne 第 5 項，選 A）**：P4 原樣接在 `FeatureEntry` 01 的內文後；P5、P6 留表、2.0 不上；B 只在 Ray 要在 landing 介紹齊三位時才評估 |

**還沒定的（待確認）**

1. **S1 開場朗讀標籤**：Futari 的開場畫面有沒有品牌字標？要 Una／Daphne 對畫面。（Daphne 的五項結論沒有回這一項。）
2. **A14／SC2 音效開關的名稱**：等 #1664 的具體提案。
3. **SC3 匿名使用統計**：Futari 要不要做、後半句寫什麼，要 Dev 對照實際送出的資料。
4. **三兄弟稱呼使用者（老大／堂主／Boss／Chief）**：在兩個人共用的情境要不要保留，請 Una 對畫面。目前台詞裡只有 M4、P4（阿正）用到「老大／Boss」；L3b 的「免驚」是台語詞，不是稱呼。
5. **L4 作廢**：L4 的字是「載入更多」按鈕按下後的字，在有金額的交易列表底下，不是 Una 規則列的畫面，所以不放台詞，維持現有字。若 Una 認為可以留，v2 原句在 L4 的「kit 出處」欄。
6. **L9 建帳本後的邀請頁**：Una 沒列這個畫面。預設：保留 L9（阿和，無 `！`，畫面沒有金額）。
7. **L3 的實作（Dev）**：`MutatedInfo`（`Dashboard.tsx:50-55`）要加上來源與分類，才能判斷「只在新增支出」與敏感分類；`settle` 要明確排除。記錄頁、愛物頁從「＋」記一筆之後的 toast：現在記錄頁的新增 callback 只 refresh（`app/(dashboard)/records/_components/RecordsList.tsx:439` 是 `const handleMutated = () => router.refresh()`，該檔沒有呼叫 `showToast`；futari main `49bfa7d`）；愛物列表的「＋」開的是 `AssetSheet`（Daphne 的陳述，我沒有逐行追）。改版後的右上「＋」要不要走 `Dashboard` 的 `handleMutated`，Dev 對照新接線查（驗收見 §12）。Toast 元件要怎麼改見 §6 規則。這是 code，不在這份表。
8. **L7b 的 2.1 評估（待 Ray；2.1 的事，不影響 2.0）**：Daphne 建議 Ray 在 2.1 只評估 L7b：由還款方或收款方主動送出、伺服器確認本筆使實際已入帳餘額歸零後，在操作者端出一個獨立、無金額的完成畫面，回帳本才看金額；兩邊角色用同一句；伴侶同步、部分還款、待確認投影、失敗、撤銷都不觸發。這需要新增完成狀態（code）。L7a 建議作廢，不評估。Ray 沒回之前的預設：2.0 不上，L7b 的字留在表裡。

**Shane**：決定 9 是先送 TestFlight 給 Shane 看。第 4、6 項（開啟音效、商店名）在 Shane 看過之前照 Ray 的選擇。

## 10. 自查

用腳本檢查過這份檔案（結果見 PR #1976 留言）：

- **驚嘆號只出現在阿正台詞、且只在 Una 規則列的五類畫面（空狀態、第一筆提示卡、記好一筆 toast、介紹頁、關於頁）；每句最多一個，沒有「！！」「？！」；台詞不與金額同行**（台詞欄沒有數字與貨幣符號）。
- **每畫面至多 1 句（回應台詞；「一畫面」是 375×667 的可視範圍，算法見 §0）**：腳本逐個畫面類型算「有效」的回應台詞，狀態是作廢、建議作廢、「2.0 不上」或「2.0 不上；2.1 候選，待 Ray 評估」的不算；L3a～c、L7a～b 是輪流句，算一句。自我介紹照 §0 的定義查：關於頁 3 句（M3、M7、M11）是同一個「堂口成員」區塊、3 個不同的人、各一句；介紹頁一頁一句（M4、M8、M12）；landing（Daphne 選 A）只有 P4 一句。
- 角頭、阿和（Corners、Snacks）的列沒有 `！`／`!`。
- 沒有「說話」欄的表：zh-TW、zh-CN、en、ja 四欄都沒有 `!`／`！`。
- 全形與半形：zh-TW、zh-CN、ja 的句子不含半形逗號、句號、問號；en 不含全形標點。
- 名字：整份檔案沒有舊拼音名（拼法列在 PR #1976 留言，不在這份檔案裡重複；大小寫照原樣查）；zh-CN 欄沒有常見繁體字（用一份清單比對，不是全字庫）；沒有「辛苦」；沒有「有種智慧」。key 名裡的小寫 `shunxintang`、`jiaotou`、`zheng`、`he` 是建議 key，沒有改。
- `copy-verify check-nbsp --check-ellipsis` 通過：整份檔案沒有誤用的省略號字元（U+22EF 混進 U+2026）。
- v2.3 新增的檢查：
  - 整份檔案沒有任何「待」字後面接 Daphne 的狀態或待決字樣（腳本逐字找，0 處）；狀態欄只有沿用、已改、待確認、作廢、新增，和三個新狀態：「2.0 不上」（P5、P6）、「建議作廢」（L7a）、「2.0 不上；2.1 候選，待 Ray 評估」（L7b）。
  - 整份檔案沒有把 `financial`、`claim`、`other` 寫成還在等 Ray 的字樣（腳本逐字找，0 處）；敏感分類只有 `health`：§6 規則、§8、L3a 的條件都只寫 `health`，並寫了 Ray 的原話與 comment 7870889480；§9 的待確認清單沒有敏感分類，決定表有。
  - L3a～c 的條件欄有「只在新增支出」與「來源與分類」；L3a～c 四語共 12 句的最長一句是 en L3b，42 字元（與 Daphne 寫的 42 字元一致）。
  - P4 的欄位寫「Daphne 選 A」；§9 待確認清單有 L7b 的 2.1 待 Ray 項；有 §12 驗收。
  - 舊稿的幾種寫法（敏感分類寫成「某某等」、toast 副行用兩個淺色變數、畫面清單列了沒有台詞的那一類）腳本逐字比對過，整份檔案找不到。
  - **四語欄與 v2.2 逐格比對：zh-TW、zh-CN、en、ja 四欄共 79 列 × 4 = 316 格，改動 0 格**（腳本讀 v2.2 的檔案比對）。
  - 79 列、各狀態的列數與 §11 的表一致，§11 列出的列各自的狀態也對。
- 已寫的是文案，沒有改 code，也沒有驗證 App 內的實際顯示。畫面類型是我讀 code 與 Una 的留言對出來的，沒有在實機上看過。Una 的複核也是讀 code：沒有實機看過 toast、首頁、月回顧、landing；landing 的高度是估的，沒有用 375×667 實測。Daphne 的結論同樣：她核對了文案、程式、色票與既有首頁截圖，畫面與實機驗收要等實作後做（見 §12）。我另外用腳本重算了 `#3A2419` 上的對比（主行 14.52:1、副行 8.79:1）、量了 L3a～c 的字數（最長 42），沒有在實機上看過。
- 母語審閱（en／ja／zh-CN）尚未做。**ja 的台詞（タメ口、`！`）是 Aria 依角色感覺寫的，kit 沒有 ja 規則。**

## 11. v1→v2.3 改了哪些列

v1 有 70 列，v2.3 有 79 列（多出 §5b 設定卡 9 列；v2 起就是 79 列）。狀態以「v1 現行字」對照現在的字串後標；沿用的列四欄文字與 v1 相同（A6 只改了指向的列號）。

| 狀態 | 列數 | 列 |
|---|---|---|
| 已改 | 35 | B1、B2、B3、B5、M1、M2、M5、M6、M9、M10、M3、M4、M7、M8、M11、M12、O0b、O1、O2、O3、O5、A4、A5、A17、L1b、L2、L3a、L3b、L3c、L5、L6、L8、P1、P7、P4 |
| 2.0 不上 | 2 | P5、P6（v2.1 是「已改」；字沒改，Daphne 選 landing 的 A，2.0 不上） |
| 建議作廢 | 1 | L7a（Daphne 建議作廢；字沒改） |
| 2.0 不上；2.1 候選，待 Ray 評估 | 1 | L7b（字沒改） |
| 待確認 | 4 | S1、A14、SC2、SC3（S1、A14 是 v1 的列；SC2、SC3 是新列） |
| 作廢 | 2 | P3B（v1 選項 B）、L4（v2.1 新作廢） |
| 新增（§5b） | 5 | SC0、SC1、SC1a、SC1b、SC1c |
| 沿用 | 29 | v1 的列 27 列：B4、B6、O0a、O1b、O2b、O3b、O4a、O4b、O6、A1、A2、A3、A6、A7、A8、A9、A10、A11、A12、A13、A15、A16、A18、L1a、L9、P2、P3；新列 SC4、SC5 兩列（既有字串） |

v2（commit `100c077`）對 v1 的換字格數是當時算的：zh-TW 18、zh-CN 24、en 40、ja 25；en 最多，因為決定 1A 把名字改成 kit 的名字。v2.1、v2.2、v2.3 沒有重算這個總數。

**v2.3 比 v2.2 又改了什麼**（用腳本逐列、逐格比對 v2.2 與 v2.3 的結果）：**zh-TW、zh-CN、en、ja 四欄的字一格都沒有改（79 列 × 4 欄 = 316 格，0 格）**；改的是狀態欄、畫面／key 欄、規則文字、§9、§10、§11，和新增的 §12。

| 列／處 | 改了什麼 | 原因 |
|---|---|---|
| 狀態欄 | L7a：2.0 不上、等 Daphne → 「建議作廢」；L7b → 「2.0 不上；2.1 候選，待 Ray 評估」；P5、P6 → 「2.0 不上」。§0 狀態表那一列換成三列 | Daphne 第 4、5 項 |
| L3a | 「畫面／key」欄：敏感分類改成「只有 `health`」（已決定）；拿掉 `financial`、`claim` 的待決寫法，改成不排除；加樣式、時間與播報的指向 | Ray 12-20「醫療就好」；Daphne 第 1 項 |
| L3b | 「畫面／key」欄：加「四語 12 句副行裡最長，en 42 字元」 | 腳本實測；Daphne 的驗收要看英文 L3b |
| L6 | 「畫面／key」欄：位置改成 Daphne 定的：h1 後、與標題左緣對齊、卡片外；順序月份 → L6 → 配對問答卡 → 輪播 | Daphne 第 3 項 |
| L7a、L7b | 「畫面／key」欄：改成 Daphne 的結論與理由；L7b 寫 2.1 的做法與不觸發的情況 | Daphne 第 4 項 |
| P4 | 「畫面／key」欄：A／B 二選一 → 「Daphne 選 A」，加位置與手機、桌面版面 | Daphne 第 5 項 |
| P5、P6 | 狀態 → 「2.0 不上」；「畫面／key」欄：預設 A → Daphne 選 A | 同上 |
| §6 規則 | 敏感分類改成只有 `health`，寫 Ray 的原話與 comment；toast 樣式改成 Daphne 的規格（顏色、對比、5000／1500 ms、`role="status"`、出場、位置、給 Dev 的 Toast 元件備註）；新增 5B 大卡位置 | Ray 12-20；Daphne 第 1、2 項 |
| §7 | A／B 的說明改成 Daphne 選 A、B 是候選（只在 Ray 要在 landing 介紹齊三位時才評估） | Daphne 第 5 項 |
| §8 | 敏感分類那一列改成只有 `health` | Ray 12-20 |
| §9 | 敏感分類（原第 5 項）從待確認清單拿掉，結案記在決定表；原第 6、10、11、12 項結案，移到決定表；新增 L7b 的 2.1 評估（待 Ray）；Dev 項補記錄頁與愛物頁的接線；待確認清單重新編號（現在 8 項） | Ray 12-20；Daphne 第 1～5 項 |
| §10 | 自查改成 v2.3 的檢查 | 版本 |
| §12（新） | 驗收（Daphne），給 Dev 與 QA | Daphne 的驗收段 |
| U2、U4、U5、基準表 | U2 改寫；加 U4（Ray 的決定）、U5（Daphne 的結論）；基準表加 v2.2 的 SHA 與 v2.3 | 版本與來源 |
| 本節的舊表 | v2.1 與 v2.2 兩張表裡，舊的狀態名與敏感分類的待決寫法，換成不帶舊狀態名的說法（意思不變，加註 v2.3 已結案） | 整份檔案不留已結案的待決字樣 |

**v2.2 比 v2.1 又改了什麼**（用腳本逐列比對 v2.1 與 v2.2 的結果）：**zh-TW、zh-CN、en、ja 四欄的字一格都沒有改**；改的是狀態欄、畫面／key 欄、規則文字與 §9。

| 列 | 改了什麼 | 原因 |
|---|---|---|
| L3a | 「畫面／key」欄：出現條件改成只在新增支出（AddSheet 新增）；還款、收款、收入、編輯、待確認轉正都不出；敏感分類當時只定了 `health`，`financial`、`claim` 還沒定（v2.3 由 Ray 定案，見上一張表）；`settle` 明確排除；加給 Dev 的備註（要有來源與分類） | Una 複核：`MutatedInfo` 沒有來源與分類，`handleMutated` 對支出、收入、還款都顯示「已記錄 {amount}」，不加條件，還款之後會跳出 L3a |
| L3b、L3c | 「畫面／key」欄加出現條件（同 L3a） | 同上 |
| L6 | 「畫面／key」欄：位置從「月回顧全螢幕的第一句」改成 `/review/[month]` 頁標題下、卡片外，不放進 `CardCategory` | 現在這頁沒有全螢幕；`CardCategory` 有分類金額 |
| L7a、L7b | 狀態「已改」→ 2.0 不上、等 Daphne 定位置（v2.3 已結案）；字沒改。L7a 加 Una 的備註（找不到位置就整組作廢，L7a 建議直接作廢） | 還款之後的 toast 與欠款卡一定有金額，現在沒有合規的位置 |
| P4 | 字沒改。「畫面／key」欄加「A／B 二選一，預設 A，等 Daphne 選」（v2.3 已選 A） | 三句掛在三張功能卡下，違反「一畫面一句」 |
| P5、P6 | 狀態「已改」→ 2.0 不上、等 Daphne 選版面（v2.3 已選 A）；字沒改 | 預設 A（只留 P4）；選 B 才放進「堂口成員」區塊 |
| M3、M4、M7、M11 | 字沒改。M3、M4 的 `！` 保留（阿正；關於頁、介紹頁都在名單內）；M7、M11 本來就沒有 `！`，沒有要收回的 | Una 複核（v2.1 結論留言把 M7、M11 列進「要收回」是筆誤） |
| 畫面類型清單（§0、§6、§10） | 刪「開場」，五類剩空狀態、第一筆提示卡、記好一筆 toast、介紹頁、關於頁 | kit 的開場只有兩個品牌字標，沒有台詞（`SplashView.swift:35`、`:38`）；S1 仍在 §4，是朗讀標籤 |
| 「一畫面」的定義（§0、§1、§6、§10） | 改用 Una 的定義：375×667 的可視範圍；回應台詞最多 1 句，自我介紹集中在一個區塊；自查腳本照改 | 見 §0 |
| §6 規則（L3 樣式） | 副行「比主行小、比主行淡，顏色由 Daphne 決定」；加「有台詞時 toast 要延長」 | toast 是深色底，淺色變數的字看不見；1500 ms 讀不完兩行 |
| §6、§8（敏感分類） | 敏感分類改成寫分類：`health`（已定）；`financial`、`claim` 當時還沒定（v2.3 由 Ray 定案）；`settle` 明確排除；`housing`、`other` 當時列為不列入，`other` 當時留了一個問題給 Ray（v2.3 已定：不排除） | Una 的分類名單 |
| §7（P4～P6） | 加 A／B 兩個版面選項、預設 A 與理由 | 見 §7 |
| §9 | 第 5、6 項改寫；原第 9 項（關於頁與介紹頁）結案；原第 10 項改成第 9 項，新增第 10～12 項（等 Daphne 的三項；v2.3 都結案了） | 見 §9 |
| U2、U3、基準表、§0 狀態表 | U2 的敏感分類改寫、加 U3（Una 的複核）、基準表加 v2.1／v2.2、狀態表加一個等 Daphne 的狀態（v2.3 換成三個新狀態） | 版本與狀態 |

**v2.1 比 v2 又改了什麼**（用腳本逐列比對 v2 與 v2.1 的結果）：

| 列 | 改了什麼 | 原因 |
|---|---|---|
| L1a | 字沒改。「說話」欄改成「—（畫面標題，不算台詞）」 | 空狀態畫面只留 L1b 一句（至多 1 句） |
| L3a | 字沒改。「畫面／key」欄加條件：只在新增時出現；編輯與敏感分類的紀錄不出（v2.2 又改了，見上一張表） | Una 規則；Ray 決定（#1658 7869961923） |
| L3b | zh-TW、zh-CN 的第一個 `！` 改成句號，剩一個 `！`（en、ja 本來就只有一個） | 一句最多一個 `！` |
| L4 | 狀態改成作廢，四語字清空（v2 原句留在「kit 出處」欄） | 在有金額的交易列表底下，不是 Una 規則列的畫面 |
| L7a | zh-TW、zh-CN、en、ja 四語改字 | 不斷定使用者的狀態：不再寫「你們一起算」 |
| M12 | 字沒改。「畫面／key」欄：不再寫「About、結算完成後」，只用介紹頁第 4 頁 | A6 的關於頁卡片用 M11；結算完成用 L7 |
| P4 | zh-TW、zh-CN、en、ja 四語句尾 `！` 改成句號 | landing 不在 Una 的 `！` 名單 |
| §3b、§6、P4～P6 | 三張台詞表加「畫面類型」欄 | 自查要看畫面 |
| B1、B2、M1、M5、M9、M11、S1、O0b、O1、O2、O3、O5、A4、L8、P1、P5、P6、P7 | 只改「v1 現行字」欄裡的舊拼音寫法，換成〔舊拼音…〕 | 整份檔案不留舊拼音名 |

v2.1 的語言欄實際換字：L3b 2 格、L4 4 格、L7a 4 格、P4 4 格，共 14 格。v2.2、v2.3 都是 0 格。

## 12. 驗收（Daphne）

給 Dev 與 QA。來源：Daphne 的結論留言（[#1976 7870814396](https://github.com/FREEDOMPJ2025/futari/pull/1976#issuecomment-7870814396)，審的是 v2.2 `b9db84c6…`）的「驗收」段；項目與順序照她的原文，括號裡是我補的檔案位置。Daphne 的備註：她核對了文案、程式、色票及既有首頁截圖，畫面與實機驗收等實作後再做。這份驗收清單是實作之後才做的事，現在沒有做。

| # | 項目 | 驗什麼 |
|---|---|---|
| V1 | L3 toast（L3a～c） | 375×667 與 320 px 寬、放大字、四語（尤其英文 L3b，四語最長 42 字元）、淺色與深色主題、VoiceOver／TalkBack。驗換行、朗讀、兩種停留時間（有台詞 5000 ms；單行 1500 ms）、首筆提示同時出現時 toast 只留主行，以及各入口的新增支出是否符合出場資格。副行對比按實際淺深主題的底色重測 |
| V2 | 記錄頁、愛物頁的「＋」 | 現行記錄頁的新增 callback 只 refresh（`RecordsList.tsx:439`）；愛物列表的「＋」開的是 `AssetSheet`。改版後對照新的右上「＋」接線，確認各入口的 toast 與出場資格 |
| V3 | 5B 首頁大卡 | 安全區與系統橫幅、摘要展開收合、兩個新增入口（右上「＋」與大卡）；浮層會蓋住「＋」、金額、結算操作或大卡時，toast 改成在頁首下方以正常流暫時佔位 |
| V4 | 月回顧 `/review/[month]` | L6 的位置（h1 後、與標題左緣對齊、卡片外）；有配對問答卡與沒有各驗一次；順序「月份 → L6 → 配對問答卡 → 回顧輪播」 |
| V5 | landing | 手機（單欄：功能 → 使用步驟）與桌面（雙欄節奏）各驗一次；P4 只有一句，P5、P6 沒有出現 |
| V6 | 2.1（若做 L7b） | 還款方與收款方各驗部分還款與全額；伴侶同步；最終餘額；失敗、撤銷、待確認投影不觸發 |
