# #1668 順心堂口吻：四語對照表 v2.1（套用 kit 新版與 Una 規則後）

草稿：文案語系 Aria。zh-TW 是主稿；zh-CN／en／ja 是對應口吻的改寫，不是逐字翻。en／ja／zh-CN 待母語審閱（Grok）。這份只有文案，沒有改 code。

**版本：v2.1（2026-12-20）**。v2（commit `100c07793ae5691682b9685c4a59237fa0d41f3a`，2026-12-19）加上兩項 12-19 的補充：Una 的出場與驚嘆號規則、Ray 對敏感分類的決定（見下面「兩項補充」）。取代 v1（commit `7def01c`）。

| 基準 | 版本 |
|---|---|
| design kit（`FREEDOMPJ2025/the-mild-bunch-kit`）main | `04505930effaa8029e84f9f3058061d0c11aef15`（2026-12-14 20:58 +0800）。2026-12-19 查 GitHub，main 仍是這個 commit，查不到 12-17、12-18 的新 commit；若 Ray 之後推上去，再補差異 |
| futari main | `49bfa7d34e8c437c14991d292dbc32b57bd39d5f`（2026-12-10） |
| v1 | `7def01ceab68fac18495a847ff3496f338ce333e`（PR #1976 前一版） |
| v2 | `100c07793ae5691682b9685c4a59237fa0d41f3a`（2026-12-19，套用 9 項決定） |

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

**12-19 的兩項補充**（v2.1 加進來；同一件事，沒有另開票）：

| 補 | 內容 | 這份表怎麼套用 |
|---|---|---|
| U1 | Una 的出場與驚嘆號規則（[#1658 留言](https://github.com/FREEDOMPJ2025/futari/issues/1658#issuecomment-7869914064)，以 Una 原文為準）。Ray 的 3B 不變，用法收窄：`！` 只給阿正、只在列出的畫面；結算、月回顧、守護用句號；欠款、刪除、錯誤、付費、伴侶動態三兄弟不出場；一畫面至多 1 句，不與金額同行 | §0、§6 規則、§8、§10。三張台詞表加「畫面類型」欄。這一輪改了哪些列見 §11 |
| U2 | **已決定（#1658 7869961923）**：Ray 2026-12-19 原話「2. A」（題號是 Una 規則那一輪的第 2 題，不是上面九項決定的第 2 項）。決定：醫療等敏感分類的紀錄，三兄弟不出台詞（採 Una 建議） | §6 規則寫「醫療等敏感分類的紀錄：三兄弟不出台詞」，是 L3a～c 的出現條件。「醫療等」的名單見 §9 |

## 0. 怎麼讀

**狀態欄**（每一列都有）

| 狀態 | 意思 |
|---|---|
| 沿用 | 這一列四語都沒有改字。若「畫面／key」寫「v1 待 Ray」，是 v1 等 Ray 決定、這次定稿 |
| 已改 | v2 有改字。**「v1 現行字」欄**列出改前的字（只列有變的語言） |
| 待確認 | 還不能定稿，原因寫在欄裡 |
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

- 有「說話」欄的表是**三兄弟的台詞**（§3b、§6、P4～P6）：照 kit 的口吻寫，可以有縮寫。**驚嘆號有條件**：只有阿正可以用，一句最多一個（不用「！！」「？！」），而且只在「畫面類型」欄寫的那幾種畫面（Una 規則列的五類：空狀態、第一筆提示卡、記好一筆 toast、介紹頁與開場、關於頁）；角頭、阿和不用。「kit 出處」寫「逐字」就是 kit 原句；寫「仿」是照 kit 的句型與口頭禪延伸；寫「無」是 kit 沒有，Aria 依角色感覺寫。**ja：kit 無 ja 規則**，Aria 依角色感覺寫（阿正短句，可帶 `！`，限列出的畫面；角頭句號與停頓；阿和重複與「〜ね」）。
- 每筆台詞多一欄「畫面類型」：用來檢查三件事：`！` 只在列出的畫面、一個畫面至多 1 句、台詞不與金額同行（§10 用腳本自查）。畫面類型寫「Una 沒列」的，見 §9。
- 沒有「說話」欄的表是一般 UI 字串：**不能出現 `!`／`！`**（§10 用腳本自查）。
- 每一列台詞都寫了畫面 key 與區域。正經區不放台詞。

**key 欄**：有現成 key 的寫現成 key。「（新）」是目前沒有的 key，名稱只是建議，Dev 可改。

**本批範圍**：品牌核心、三兄弟、開場與介紹頁、關於頁與選單、情感節點台詞、landing 與登入頁，加 §5b 設定卡。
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
- 一個畫面最多一句台詞；正經區的畫面不放角色台詞；同一句口頭禪不連續出現；**帳旁邊不吵**（#1658 第 9 項）：金額、欠款同框的畫面不放台詞；台詞不與金額同一行（Una 規則）。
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
| L3a | 已改 | 阿正 | 記好一筆 toast（副行） | 記完一筆後的 toast 副行（新）`shunxintang.lines.recorded[0]`。主行 `common.toast.recorded` 沿用。**不斷定使用者的狀態**（kit `人設.md:215`）。**只在新增時出現，編輯不出；醫療等敏感分類的紀錄不出**（見規則） | 記好了！這筆我收著。 | 记好了！这笔我收着。 | Logged! I got this one. | 記録したよ！これは預かったからね。 | 輕鬆 | 仿 `TheMildBunch.md:159`（"Done! I'm getting chicken."）句型 | zh-TW：記好了，今天也辛苦了。zh-CN：记好了，今天也辛苦啦。en：Logged. Nice work today.（斷定使用者的狀態，違反 kit，撤回） |
| L3b | 已改 | 阿正 | 記好一筆 toast（副行） | `shunxintang.lines.recorded[1]`（新） | 記好了。帳不會跑掉，免驚！ | 记好了。账不会跑，别怕！ | Logged! The numbers aren't going anywhere. | 記録したよ！数字は逃げないから。 | 輕鬆 | 「免驚」逐字 `人設.md:275`；其餘無 | zh-TW：記好了，帳不會跑掉。；v2：記好了！帳不會跑掉，免驚！（兩個 `！`，v2.1 減為一個） |
| L3c | 已改 | 阿正 | 記好一筆 toast（副行） | `shunxintang.lines.recorded[2]`（新） | 手快吧？記好了！ | 手快吧？记好了！ | Quick hands, right? Logged! | 手が早いでしょ？記録したよ！ | 輕鬆 | 無 | zh-TW：手快吧？記好了。 |
| L4 | 作廢 | 角頭 | —（作廢） | 載入中 `transactionFeed.loading`。這個字是交易列表底下「載入更多」**按鈕按下後的字**（`TransactionFeed.tsx:373`），在有金額的列表旁。**v2.1 作廢**：這不是 Una 規則列的任何一種畫面，台詞不放在有金額的列表；維持現有字「載入中…」 | — | — | — | — | — | v2 原句（作廢）：翻帳本中…／翻账本中…／Flipping through the ledger…／家計簿をめくっています…。要留的話請 Una 對畫面，見 §9 | 維持現有字 `transactionFeed.loading` |
| L5 | 已改 | 阿和 | 月回顧：空狀態 | 還沒有月回顧 `monthlyReview.index.emptyBody`。標題 `emptyHeading` 沿用 | 記滿一個月，回顧就會在這裡等你們喔。到時候，我們一起回頭看。 | 记满一个月，回顾就会在这里等你们哦。到时候，我们一起回头看。 | Okay okay, after a full month of records, the review shows up here. Then we look back together. | ひと月分の記録がたまると、ここに振り返りが届くよ。そのときは、一緒に見てみようね。 | 溫和 | 仿 `TheMildBunch.md:127`（"Okay okay okay."）與阿和的語助詞（`人設.md:337`） | zh-TW：記滿一個月，回顧就會出現在這裡。到時候，我們一起回頭看。ja：…みんなで見てみましょう。（Grok 建議，改「一緒に」） |
| L6 | 已改 | 阿和 | 月回顧：開頭 | 月回顧全螢幕的第一句（新）`shunxintang.lines.reviewOpen`。月回顧是溫和區：只寫好話 | 來，一起看看這個月。 | 来，一起看看这个月。 | Come on, let's look at this month together. | さあ、この一か月を一緒に見てみようね。 | 溫和 | 仿 `TheMildBunch.md:128`（Snacks 帶著大家一起） | zh-TW：這個月，我們一起走過來了。（斷定一個月的過程，改成邀請） |
| L7a | 已改 | 阿和 | 結算完成 | 記錄完一筆還款或收款之後（新）`shunxintang.lines.settled[0]`。**不跟金額、欠款同框** | 這筆記好了。帳又清楚了一點。 | 这笔记好了。账又清楚了一点。 | Got it written down. The books are a little clearer. | 記録したよ。家計簿、またすこしすっきりしたね。 | 溫和 | 無（依 `人設.md:215` 的「不斷定」改寫） | zh-TW：算清楚了，你們都辛苦了。en：All squared up. Well done, both of you.（斷定使用者的狀態，撤回）；v2：這筆記好了，謝謝你們一起算。（預設是兩個人一起算的，v2.1 改成只說帳） |
| L7b | 已改 | 阿和 | 結算完成 | `shunxintang.lines.settled[1]`（新）。「順心」的諧音，en 沒有對應，改寫成同樣的意思 | 帳算順了。 | 账算顺了。 | Books sorted. Smooth. | 家計簿、すっきり整ったね。 | 溫和 | 無 | zh-TW：帳清了，心也順了。（替使用者說「心順了」，撤回） |
| L8 | 已改 | 角頭 | 守護分頁（空狀態） | 守護分頁還沒有保單 `assets.tabEmpty.guardianHint`。功能說法沿用現有句，只加「角頭說」，不多承諾功能。愛物首次出現加說明 | 還沒有保單。角頭說，守護愛物的保障也可以一起記下。 | 还没有保单。角头说，守护爱物的保障也可以一起记下。 | No policies yet. Corners says the coverage that guards your Aibutsu (the things you love) can go here too. | まだ保険がありません。角頭は、大切なもの（愛物）を守る保障もここに記録できる、と言っています。 | 輕鬆 | 無 | en：〔舊拼音：角頭〕 says the coverage that guards your aibutsu can go here too.；ja：角頭いわく、愛物を守る保障も… |
| L9 | 沿用 | 阿和 | 建帳本後的邀請頁（Una 沒列） | 建好帳本、邀請對方的標題 `setup.invite.heading` | 帳本備好了，請對方進來坐 | 账本备好了，请对方进来坐 | The ledger's ready. Ask your partner to pull up a chair. | 家計簿の用意ができました。お相手をお迎えしましょう | 輕鬆 | 無 | 同 v1 |

台詞的使用規則（Una 規則 + Ray 12-19 的補充決定；來源見上面「兩項補充」）：

- **誰能用 `！`**：只有阿正。一句最多一個，不用「！！」「？！」。en 同（Frankie 一句最多一個 `!`）。角頭（Corners）、阿和（Snacks）不用 `！`／`!`：角頭用句號與「…」，阿和用疊字與語助詞。
- **哪些畫面可以用 `！`**（阿正）：空狀態（L1）、第一筆提示卡（L2）、記好一筆 toast 的副行（L3）、開場與介紹頁、關於頁。其他畫面一律句號。landing 的 P4～P6 不在 Una 的名單，預設不用 `！`（見 §9）。
- **用句號的畫面**：結算完成（L7，只講溫和好話）、月回顧（L5、L6）、守護分頁與保單（L8，角頭）。溫和區只有好話，不開玩笑。
- **三兄弟不出場**：欠款卡、結算頁、還款與收款表單；刪除、離開帳本、刪除帳號；錯誤、同步失敗、離線；付費、打賞、保單續期和到期；伴侶動態提示與和伴侶有關的推播；日後的「提醒對方付款」。首頁大卡與右上「＋」是一般 UI，不用 `！`，也不放台詞。完整清單見 §8。
- **醫療等敏感分類的紀錄：三兄弟不出台詞**。**已決定（#1658 7869961923）**。L3a～c 在這類紀錄的 toast 上不出現；「醫療等」的名單見 §9。
- **數量**：一個畫面最多 1 句台詞。畫面上已經有別的提示（錯誤、旅行、更新）時，台詞不出現。L3a～c、L7a～b 是輪流的句子，一次只出一句。
- **跟金額的距離**：台詞不與金額同一行，也不放進顯示金額的卡片。toast 裡金額是主行，台詞是副行（字比較小、顏色比較淡），與最近的金額至少隔一行或 8pt。
- **L3**：三句輪流，不要每一筆都出現；建議第一筆、之後每隔幾筆才出現一次。**只在新增時出現，編輯不出現**（程式在 `Dashboard.tsx:296` 已用 `info.edit` 分開 `updated`／`recorded` 兩種 toast）。刪除的 toast 沒有台詞。
- **不斷定使用者的狀態**（kit `人設.md:215`）：L3a、L7a 只說帳被怎麼處理了（記好了、收著、清楚了一點），不說使用者的感受或功勞。**不把過完一段時間當成就**（kit `人設.md:216`）：L6 只邀請一起看，不說「走過來了」。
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

landing 上的三兄弟一句話（台詞；ja 在每個畫面第一次出現名字時加讀音）：

| # | 狀態 | 說話 | 畫面類型 | 畫面／key | zh-TW | zh-CN | en | ja | 區 | kit 出處 | v1 現行字 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P4 | 已改 | 阿正 | landing（Una 沒列） | `landing.f1Persona`（新）「雙人記帳」卡片下的一行。字用 M4，句尾改句號（landing 不在 Una 的 `！` 名單，見 §9） | 阿正：老大你講，我來記。 | 阿正：老大你说，我来记。 | Frankie: Say less, Boss. I'm logging it. | 阿正（アージェン）：言ってくれたら、すぐ記録するよ。 | 輕鬆 | 同 M4 | zh-TW：阿正：先記再說，不用想太多。en：〔舊拼音：阿正〕: Log it first. Think later.；v2：阿正：老大你講，我來記！／老大你说，我来记！／Frankie: Say less, Boss. I'm logging it!／…すぐ記録するよ！ |
| P5 | 已改 | 角頭 | landing（Una 沒列） | `landing.f3Persona`（新）「守護保險」卡片下的一行。用 M8 | 角頭：這筆，看到了。 | 角头：这笔，看到了。 | Corners: Noted. I've seen this one. | 角頭（ジャオトウ）：この一件、見ておいた。 | 輕鬆 | 同 M8 | zh-TW：角頭：這筆，我看過了。en：〔舊拼音：角頭〕: I've looked at this one. |
| P6 | 已改 | 阿和 | landing（Una 沒列） | `landing.f4Persona`（新）「記帳統計」卡片下的一行。用 M12 | 阿和：沒事沒事，我們慢慢算。 | 阿和：没事没事，我们慢慢算。 | Snacks: Okay okay. No rush. We'll work it out. | 阿和（アーフー）：だいじょうぶ、だいじょうぶ。ゆっくりいこうね。 | 溫和 | 同 M12 | en：〔舊拼音：阿和〕: No worries. We'll work it out, no rush. ja：阿和：だいじょうぶ、ゆっくり数えよう。 |

位置與樣式由 Dev／Daphne 決定。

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
| 敏感分類的紀錄 | 醫療等分類的「記好一筆」toast（L3） | 副行不出台詞（**已決定**，#1658 7869961923）。主行 `common.toast.recorded` 照原字 |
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

**12-19 兩項補充：已決定的**

| 項目 | 狀態 |
|---|---|
| 醫療等敏感分類的紀錄，三兄弟不出台詞 | **已決定（#1658 7869961923）**。Ray 原話「2. A」，採 Una 建議。寫在 §6 規則，是 L3a～c 的出現條件 |
| Una 規則：`！` 只給阿正且只在列出的畫面；結算、月回顧、守護用句號；不出場清單；一畫面至多 1 句；不與金額同行 | 照 Una 原文（#1658 7869914064）套用，見 §0、§6、§8、§10 |

**還沒定的（待確認）**

1. **S1 開場朗讀標籤**：Futari 的開場畫面有沒有品牌字標？要 Una／Daphne 對畫面。
2. **A14／SC2 音效開關的名稱**：等 #1664 的具體提案。
3. **SC3 匿名使用統計**：Futari 要不要做、後半句寫什麼，要 Dev 對照實際送出的資料。
4. **三兄弟稱呼使用者（老大／堂主／Boss／Chief）**：在兩個人共用的情境要不要保留，請 Una 對畫面。目前台詞裡只有 M4、P4（阿正）用到「老大／Boss」；L3b 的「免驚」是台語詞，不是稱呼。
5. **「醫療等」的名單**：已決定的是規則，名單沒有人給過：Una 的留言只寫「醫療這類分類」，Ray 的決定寫「醫療等」，我沒有自己擴大範圍。Dev 套用時要對照 App 的分類清單（`lib/categories.ts`，目前有「醫療」`health`）決定哪些算「等」；名單請 Una 或 Ray 定。沒有名單前，預設只排除「醫療」。
6. **landing 的 P4～P6**：Una 的名單沒列 landing。預設：三句保留，P4 的 `！` 改句號（P5、P6 本來就沒有）。若 Una 認為 landing 可以用 `！`，P4 換回 v2 的字（見 P4「v1 現行字」欄）。另外，三句分在同一個捲動頁的三張功能卡下，算不算「一畫面一句」也請 Una 判斷。
7. **L4 作廢**：L4 的字是「載入更多」按鈕按下後的字，在有金額的交易列表底下，不是 Una 規則列的畫面，所以不放台詞，維持現有字。若 Una 認為可以留，v2 原句在 L4 的「kit 出處」欄。
8. **L9 建帳本後的邀請頁**：Una 沒列這個畫面。預設：保留 L9（阿和，無 `！`，畫面沒有金額）。
9. **關於頁與介紹頁**：關於頁有三張成員卡（M3、M7、M11 各一句本人的話），我把它們當成介紹文案，不是回應使用者動作的台詞；這算不算「一畫面一句」請 Una 判斷。介紹頁每頁一句（M4、M8、M12）。
10. **L3「編輯不出現」的實作**：Dev 在 `Dashboard.tsx:296` 附近用 `info.edit` 判斷；敏感分類的判斷要讀被記錄那筆的分類。這是 code，不在這份表。

**Shane**：決定 9 是先送 TestFlight 給 Shane 看。第 4、6 項（開啟音效、商店名）在 Shane 看過之前照 Ray 的選擇。

## 10. 自查

用腳本檢查過這份檔案（結果見 PR #1976 留言）：

- **驚嘆號只出現在阿正台詞、且只在 Una 規則列的五類畫面（空狀態、第一筆提示卡、記好一筆 toast、介紹頁與開場、關於頁）；每句最多一個，沒有「！！」「？！」；每畫面至多 1 句；台詞不與金額同行**（台詞欄沒有數字與貨幣符號）。L3a～c、L7a～b 是輪流句，算一句。關於頁（M3、M7、M11）與 landing（P4～P6）有多句，沒有算通過，列在 §9 待確認。
- 角頭、阿和（Corners、Snacks）的列沒有 `！`／`!`。
- 沒有「說話」欄的表：zh-TW、zh-CN、en、ja 四欄都沒有 `!`／`！`。
- 全形與半形：zh-TW、zh-CN、ja 的句子不含半形逗號、句號、問號；en 不含全形標點。
- 名字：整份檔案沒有舊拼音名（拼法列在 PR #1976 留言，不在這份檔案裡重複；大小寫照原樣查）；zh-CN 欄沒有常見繁體字（用一份清單比對，不是全字庫）；沒有「辛苦」；沒有「有種智慧」。key 名裡的小寫 `shunxintang`、`jiaotou`、`zheng`、`he` 是建議 key，沒有改。
- `copy-verify check-nbsp --check-ellipsis` 通過：整份檔案沒有誤用的省略號字元（U+22EF 混進 U+2026）。
- 已寫的是文案，沒有改 code，也沒有驗證 App 內的實際顯示。畫面類型是我讀 code 與 Una 的留言對出來的，沒有在實機上看過。
- 母語審閱（en／ja／zh-CN）尚未做。**ja 的台詞（タメ口、`！`）是 Aria 依角色感覺寫的，kit 沒有 ja 規則。**

## 11. v1→v2.1 改了哪些列

v1 有 70 列，v2.1 有 79 列（多出 §5b 設定卡 9 列；v2 起就是 79 列）。狀態以「v1 現行字」對照現在的字串後標；沿用的列四欄文字與 v1 相同（A6 只改了指向的列號）。

| 狀態 | 列數 | 列 |
|---|---|---|
| 已改 | 39 | B1、B2、B3、B5、M1、M2、M5、M6、M9、M10、M3、M4、M7、M8、M11、M12、O0b、O1、O2、O3、O5、A4、A5、A17、L1b、L2、L3a、L3b、L3c、L5、L6、L7a、L7b、L8、P1、P7、P4、P5、P6 |
| 待確認 | 4 | S1、A14、SC2、SC3（S1、A14 是 v1 的列；SC2、SC3 是新列） |
| 作廢 | 2 | P3B（v1 選項 B）、L4（v2.1 新作廢） |
| 新增（§5b） | 5 | SC0、SC1、SC1a、SC1b、SC1c |
| 沿用 | 29 | v1 的列 27 列：B4、B6、O0a、O1b、O2b、O3b、O4a、O4b、O6、A1、A2、A3、A6、A7、A8、A9、A10、A11、A12、A13、A15、A16、A18、L1a、L9、P2、P3；新列 SC4、SC5 兩列（既有字串） |

v2（commit `100c077`）對 v1 的換字格數是當時算的：zh-TW 18、zh-CN 24、en 40、ja 25；en 最多，因為決定 1A 把名字改成 kit 的名字。v2.1 沒有重算這個總數。

**v2.1 比 v2 又改了什麼**（用腳本逐列比對 v2 與 v2.1 的結果）：

| 列 | 改了什麼 | 原因 |
|---|---|---|
| L1a | 字沒改。「說話」欄改成「—（畫面標題，不算台詞）」 | 空狀態畫面只留 L1b 一句（至多 1 句） |
| L3a | 字沒改。「畫面／key」欄加條件：只在新增時出現；編輯與醫療等敏感分類的紀錄不出 | Una 規則；Ray 決定（#1658 7869961923） |
| L3b | zh-TW、zh-CN 的第一個 `！` 改成句號，剩一個 `！`（en、ja 本來就只有一個） | 一句最多一個 `！` |
| L4 | 狀態改成作廢，四語字清空（v2 原句留在「kit 出處」欄） | 在有金額的交易列表底下，不是 Una 規則列的畫面 |
| L7a | zh-TW、zh-CN、en、ja 四語改字 | 不斷定使用者的狀態：不再寫「你們一起算」 |
| M12 | 字沒改。「畫面／key」欄：不再寫「About、結算完成後」，只用介紹頁第 4 頁 | A6 的關於頁卡片用 M11；結算完成用 L7 |
| P4 | zh-TW、zh-CN、en、ja 四語句尾 `！` 改成句號 | landing 不在 Una 的 `！` 名單 |
| §3b、§6、P4～P6 | 三張台詞表加「畫面類型」欄 | 自查要看畫面 |
| B1、B2、M1、M5、M9、M11、S1、O0b、O1、O2、O3、O5、A4、L8、P1、P5、P6、P7 | 只改「v1 現行字」欄裡的舊拼音寫法，換成〔舊拼音…〕 | 整份檔案不留舊拼音名 |

語言欄實際換字：L3b 2 格、L4 4 格、L7a 4 格、P4 4 格，共 14 格。
