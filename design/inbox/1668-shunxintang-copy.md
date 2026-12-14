# #1668 順心堂口吻：四語對照表（第一批）

草稿：文案語系 Aria。zh-TW 是主稿；zh-CN／en／ja 是對應口吻的改寫，不是逐字翻。en／ja／zh-CN 待母語審閱（Grok）。這份只有文案，沒有改 code。

## 0. 怎麼讀

**區域標記**（對應 #1658 第 9 項「幽默的界線」）

| 標記 | 意思 |
|---|---|
| 輕鬆 | 可以有台式幽默 |
| 溫和 | 結算與月回顧：只寫好話，不開玩笑 |
| **正經** | 欠款、刪除、退出帳本、錯誤／同步失敗、付費：照原字，不加角色台詞，不開玩笑。完整清單見 §8 |
| 中性 | 一般功能字：不加台詞，維持簡潔 |

**key 欄**：有現成 key 的寫現成 key。「（新）」是目前沒有的 key，名稱只是建議，Dev 可改。標「沿用」的，四語都不改字。

**本批範圍**：品牌核心、三兄弟、開場與介紹頁、關於頁與選單、情感節點台詞、landing 與登入頁。
**本批不動**：`signIn.about`（作者自述）、`useCase`、`migrate`、`seo`、`quiz`、`featureOuting`、`featureShortcuts`、`privacyPage`、`termsPage`、`trust`、JSON-LD。理由：這些是搜尋語意、隱私與信任宣稱或作者自述，不是順心堂口吻的範圍。要動的話另開一批。

## 1. 四語規則

| | zh-TW | zh-CN | en | ja |
|---|---|---|---|---|
| 口吻 | 台灣口語，溫馨，帶一點台式幹話 | 一樣口語、一樣溫暖，用大陸日常說法；不硬搬台式幹話，不用網路梗 | 朋友間的輕鬆短句；幽默在用詞，不靠諧音 | 以です・ます為底；角色台詞可用「〜ね」「〜よ」；不直譯中文語助詞 |
| 順心堂 | 順心堂 | 顺心堂 | Shunxintang | 順心堂（シュンシンタン），第一次出現加讀音 |
| 阿正 | 阿正 | 阿正 | A-Zheng | 阿正（アージェン） |
| 角頭 | 角頭 | 角头 | Jiao-Tou | 角頭（ジャオトウ） |
| 阿和 | 阿和 | 阿和 | A-He | 阿和（アーフー） |
| 標點 | 全形 | 全形 | 半形 | 全形，數字半形 |
| 不要 | 視頻、質量、下午好 | 台語詞直接搬；流行梗 | 直譯台式幹話；感嘆號 | タメ口過頭；直譯語助詞 |

- 四語都沿用現有規則：UI 文案不用感嘆號，不用「管理／追蹤／監控」（en manage／track／monitor，ja 管理／追跡／監視）。
- 日文名字加讀音：第一次出現用「阿正（アージェン）」；元件支援 ruby 的地方用 ruby，之後只寫漢字。讀音採國語，跟 en 的 Jiao-Tou 同一套。「阿和」讀成アーフー，避開「アホ」。
- 一個畫面最多一句台詞；正經區的畫面不放角色台詞；同一句口頭禪不連續出現。

## 2. 品牌核心

| # | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|
| B1 | `shunxintang.gangName`（新）About、介紹頁、登入頁首次出現 | 順心堂 | 顺心堂 | Shunxintang | 順心堂（シュンシンタン） | 中性 |
| B2 | `shunxintang.madeBy`（新）About 主視覺名牌、landing 名牌、登入頁底 | 順心堂出品 | 顺心堂出品 | Made by Shunxintang | 順心堂 制作 | 中性 |
| B3 | `shunxintang.motto`（新）About 主視覺副標、介紹頁第一頁。**zh-TW 已定案（#1658 第 1 項）** | 陪兩個人一起把家裡的帳記下來、分清楚、回頭看。 | 陪两个人一起把家里的账记下来、分清楚、回头看。 | Here for two people writing down the household money, splitting it clearly, and looking back together. | ふたりの家計を一緒に書きとめて、きちんと分けて、振り返る。そのそばにいます。 | 中性 |
| B4 | `shunxintang.rule.heading`（新）About 規則一條的標題 | 堂規只有一條 | 堂规只有一条 | One house rule | 堂のきまりは、ひとつだけ | 溫和 |
| B5 | `shunxintang.rule.body`（新）About 堂規。**zh-TW 已定案（#1658 第 3 項）** | 帳可以算清楚，人不用計較。 | 账可以算清楚，人不用计较。 | The books can be exact. You two don't have to keep score. | お金はきっちり数えても、ふたりは数え合わなくていい。 | 溫和 |
| B6 | `shunxintang.rule.note`（新）堂規下方一行（選用；kit 原則「最後拍板的永遠是使用者」） | 最後拍板的，永遠是你們。 | 最后拍板的，永远是你们。 | You two always have the last word. | 最後に決めるのは、いつもふたりです。 | 溫和 |

## 3. 三兄弟：名字、擔當、介紹、口頭禪

分工照 #1658 第 2 項：阿正記帳；角頭把關、對帳、結算、保單；阿和調解、分攤結算。介紹句都不用人稱代名詞，因為三位是角色，不是人。

| # | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|
| M1 | `shunxintang.members.zheng.name` 名牌、泡泡 | 阿正 | 阿正 | A-Zheng | 阿正（アージェン） | 中性 |
| M2 | `shunxintang.members.zheng.role` 名牌旁的小標 | 記帳衝鋒 | 记账冲锋 | First to log | 記録の一番乗り | 中性 |
| M3 | `shunxintang.members.zheng.intro` About 卡片 | 個性直、手比腦袋快。你才說要記，這筆已經記好了。 | 性子直，手比脑袋快。你刚说要记，这笔已经记好了。 | Straight talker, hands faster than head. Say "log it" and it's already logged. | まっすぐな性格で、頭より手が先に動きます。「記録して」と言う前に、もう記録済みです。 | 輕鬆 |
| M4 | `shunxintang.members.zheng.catchphrase` 介紹頁泡泡、landing 卡片 | 先記再說，不用想太多。 | 先记再说，不用想太多。 | Log it first. Think later. | まず記録、考えるのはあとで。 | 輕鬆 |
| M5 | `shunxintang.members.jiaotou.name` | 角頭 | 角头 | Jiao-Tou | 角頭（ジャオトウ） | 中性 |
| M6 | `shunxintang.members.jiaotou.role` | 把關擔當 | 把关担当 | Keeps watch | 見張り役 | 中性 |
| M7 | `shunxintang.members.jiaotou.intro` | 話不多、眼很利。帳對不對、保單顧得好不好，都看在眼裡。 | 话不多，眼很利。账对不对、保单有没有照看好，都看在眼里。 | Few words, sharp eyes. Whether the books add up and the policies are looked after, nothing gets past. | 口数は少なく、目はするどい。家計簿が合っているか、保険がきちんと守られているか、ぜんぶ見ています。 | 輕鬆 |
| M8 | `shunxintang.members.jiaotou.catchphrase` | 這筆，我看過了。 | 这笔，我看过了。 | I've looked at this one. | この一件、見ておいた。 | 輕鬆 |
| M9 | `shunxintang.members.he.name` | 阿和 | 阿和 | A-He | 阿和（アーフー） | 中性 |
| M10 | `shunxintang.members.he.role` | 和事佬 | 和事佬 | Peacemaker | まとめ役 | 中性 |
| M11 | `shunxintang.members.he.intro` | 堂口的和事佬，最會陪人。分帳、結算的時候，負責把話講好聽。 | 堂口的和事佬，最会陪人。分账、结算的时候，负责把话说得好听。 | The crew's peacemaker and the best company around. When it's time to split or settle, A-He keeps it kind. | 堂のなかのまとめ役で、いちばんの付き合い上手。割り勘や精算のときは、やさしい言葉でまとめてくれます。 | 溫和 |
| M12 | `shunxintang.members.he.catchphrase` 只用在介紹頁、About、結算完成後；**不放在顯示欠款金額的畫面** | 沒事沒事，我們慢慢算。 | 没事没事，我们慢慢算。 | No worries. We'll work it out, no rush. | だいじょうぶ、ゆっくり数えよう。 | 溫和 |

## 4. 開場與介紹頁

開場約 2 秒，只有三兄弟彈出來，沒有字；螢幕閱讀器標籤如下。

| # | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|
| S1 | `shunxintang.splash.a11yLabel`（新）開場的朗讀標籤 | 順心堂 Futari | 顺心堂 Futari | Shunxintang Futari | 順心堂 Futari | 中性 |

介紹頁改成五頁：第一頁、三兄弟各一頁、結尾頁。每頁最多三個閱讀重點（名牌、口頭禪泡泡、一句話）。**每頁的一句話都沿用現有 `onboarding.cards` 的字，四語不改**，只是換到新的頁面。

| # | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|
| O0a | 第 1 頁標題 `onboarding.pages[0].title`（新）。沿用 landing 的主標 | 兩個人，一本帳。 | 两个人，一本账。 | Two of you, one ledger. | ふたりで、ひとつの家計簿。 | 輕鬆 |
| O0b | 第 1 頁內文 `onboarding.pages[0].body`（新） | 順心堂三兄弟開了一攤 Futari，<br>陪兩個人一起把家裡的帳記下來、分清楚、回頭看。 | 顺心堂三兄弟开了一摊 Futari，<br>陪两个人一起把家里的账记下来、分清楚、回头看。 | Shunxintang's three brothers opened a little stall called Futari.<br>Here for two people writing down the household money, splitting it clearly, and looking back together. | 順心堂の三兄弟が、Futari という小さな店を開きました。<br>ふたりの家計を一緒に書きとめて、きちんと分けて、振り返る。そのそばにいます。 | 輕鬆 |
| O1 | 第 2 頁（阿正）小標 `onboarding.pages[1].eyebrow`（新）。名字用 M1，泡泡用 M4 | 順心堂・記帳衝鋒 | 顺心堂・记账冲锋 | Shunxintang · First to log | 順心堂・記録の一番乗り | 中性 |
| O1b | 第 2 頁內文，沿用 `onboarding.cards[0].quote` | Futari 不會問，<br>誰花得比較多。 | Futari 不会问，<br>谁花得比较多。 | Futari won’t ask<br>who spent more. | Futari は、<br>どちらが多く使ったかを<br>聞きません。 | 輕鬆 |
| O2 | 第 3 頁（角頭）小標 `onboarding.pages[2].eyebrow`（新）。名字用 M5，泡泡用 M8 | 順心堂・把關擔當 | 顺心堂・把关担当 | Shunxintang · Keeps watch | 順心堂・見張り役 | 中性 |
| O2b | 第 3 頁內文，沿用 `onboarding.cards[3].quote` | 保險不是費用 —<br>是和對方一起<br>守護的承諾。 | 保险不是开销 —<br>是和对方一起<br>守护的承诺。 | Insurance isn’t a cost —<br>it’s a promise you keep<br>with each other. | 保険は費用ではなく —<br>パートナーと一緒に<br>守る約束。 | 輕鬆 |
| O3 | 第 4 頁（阿和）小標 `onboarding.pages[3].eyebrow`（新）。名字用 M9，泡泡用 M12 | 順心堂・和事佬 | 顺心堂・和事佬 | Shunxintang · Peacemaker | 順心堂・まとめ役 | 中性 |
| O3b | 第 4 頁內文，沿用 `onboarding.cards[1].quote` | 進到 Futari 的，<br>就是我們*共同的*。 | 进到 Futari 的，<br>就是我们*共同的*。 | What comes into Futari<br>is *ours*. | Futari に入ったものは、<br>ふたりの*共有のもの*。 | 輕鬆 |
| O4a | 第 5 頁標題 `onboarding.pages[4].title`（新） | 三兄弟到齊了。 | 三兄弟到齐了。 | All three are here. | 三兄弟がそろいました。 | 輕鬆 |
| O4b | 第 5 頁內文，沿用 `onboarding.cards[4].quote` | 準備好了嗎？<br>就從第一筆<br>慢慢開始。 | 准备好了吗？<br>就从第一笔<br>慢慢开始。 | Ready?<br>Start with the first entry,<br>one step at a time. | 準備はいいですか？<br>最初の1件から、<br>ゆっくり始めましょう。 | 輕鬆 |
| O5 | `onboarding.heading`（螢幕閱讀器用標題） | 認識順心堂三兄弟 | 认识顺心堂三兄弟 | Meet the three brothers of Shunxintang | 順心堂の三兄弟をご紹介 | 中性 |
| O6 | `onboarding.next` | 下一位 | 下一位 | Next | 次へ | 中性 |

`onboarding.skip`、`onboarding.start`、`onboarding.progress` 沿用，不改。舊的第 3 張「薪水日」（`cards[2]`）在新介紹頁沒有位置，見 §9 第 4 項。

## 5. 關於頁與選單

| # | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|
| A1 | `about.title`（新）頁標題 | 關於 Futari | 关于 Futari | About Futari | Futari について | 中性 |
| A2 | 主視覺：App 名、B2 名牌、B3 副標 | 見 B2、B3 | 見 B2、B3 | See B2, B3 | See B2, B3 | 中性 |
| A3 | `about.what.heading`（新） | 這攤在做什麼？ | 这摊在做什么？ | What does this stall do? | この店は、何をする店？ | 輕鬆 |
| A4 | `about.what.body`（新） | 家裡的帳，是一筆一筆、一天一天累起來的。順心堂三兄弟開了這一攤，陪你們記下來、分清楚，再一起回頭看。 | 家里的账，是一笔一笔、一天一天累起来的。顺心堂三兄弟开了这一摊，陪你们记下来、分清楚，再一起回头看。 | Household money adds up one entry at a time, one day at a time. The three brothers of Shunxintang opened this stall to keep you company while you write it down, split it clearly, and look back together. | 家計は、ひとつずつ、一日ずつ積み重なっていくもの。順心堂の三兄弟は、ふたりが書きとめて、きちんと分けて、一緒に振り返るのに付き合うために、この店を開きました。 | 輕鬆 |
| A5 | `about.members.heading`（新）堂口成員 | 堂口成員 | 堂口成员 | The crew | 堂のなかま | 中性 |
| A6 | 三張成員卡：名字、小標、介紹 | 見 M1～M3、M5～M7、M9～M11 | 同左 | Same | Same | 輕鬆 |
| A7 | `about.how.heading`（新） | 怎麼用 | 怎么用 | How it works | 使い方 | 中性 |
| A8 | `about.how.step1.title／body`（新） | 記一筆<br>一杯咖啡、一頓晚餐都算數，先記下來就好。 | 记一笔<br>一杯咖啡、一顿晚餐都算数，先记下来就好。 | Log an entry<br>A coffee counts. So does a dinner. Just write it down. | ひとつ記録する<br>コーヒー一杯でも夕食でも大丈夫。まず書きとめれば、それで十分です。 | 輕鬆 |
| A9 | `about.how.step2.title／body`（新） | 分清楚<br>怎麼分，你們說了算。算好的帳，兩個人都看得到。 | 分清楚<br>怎么分，你们说了算。算好的账，两个人都看得到。 | Split it clearly<br>How to split is up to the two of you. You both see where things stand. | きちんと分ける<br>分け方はふたりで決めて大丈夫。いまの状況は、ふたりとも見られます。 | 輕鬆 |
| A10 | `about.how.step3.title／body`（新）。內文沿用 landing 現有句子 | 回頭看<br>日子一天天記下來，回頭看會很暖。 | 回头看<br>日子一天天记下来，回头看会很暖。 | Look back<br>Day by day, looking back will feel warm. | 振り返る<br>一日ずつ記していけば、振り返ったとき心が温かくなります。 | 輕鬆 |
| A11 | 堂規區塊 | 見 B4、B5、B6 | 見 B4、B5、B6 | See B4, B5, B6 | See B4, B5, B6 | 溫和 |
| A12 | `menu.appearance`（新）左上選單 | 外觀 | 外观 | Appearance | 外観 | 中性 |
| A13 | `menu.appearance.options`（新） | 跟隨系統／淺色／深色 | 跟随系统／浅色／深色 | Match system / Light / Dark | システムに合わせる／ライト／ダーク | 中性 |
| A14 | `menu.sound`（新） | 音效 | 音效 | Sound effects | 効果音 | 中性 |
| A15 | `menu.replayIntro`（新） | 重看介紹 | 重看介绍 | Replay the intro | 紹介をもう一度見る | 中性 |
| A16 | `about.credit.tagline`（新）出品資訊。四語都不翻 | Kind of wisdom, kind of love. | Kind of wisdom, kind of love. | Kind of wisdom, kind of love. | Kind of wisdom, kind of love. | 中性 |
| A17 | `about.credit.lab`（新）出品方名稱。en／ja 寫法待定，見 §9 第 3 項 | 有種智慧實驗室 | 有种智慧实验室 | 有種智慧實驗室 (pending) | 有種智慧實驗室（待定） | 中性 |
| A18 | `about.version`（新） | 版本 {version} | 版本 {version} | Version {version} | バージョン {version} | 中性 |

A13 這格是三個選項的並列說明，實際 UI 是三個分段按鈕，Dev 拆成三個字串即可。

## 6. 三兄弟台詞：情感節點

每筆台詞標了說話的人。台詞只出現在這些時刻，其他畫面維持原字。

| # | 說話 | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|---|
| L1a | 阿正 | 帳本還沒有任何紀錄：`feed.noRecordsTitle` | 帳本還空空的 | 账本还空空的 | The ledger's still empty | まだ空っぽの家計簿です | 輕鬆 |
| L1b | 阿正 | 同畫面 `feed.noRecordsHint`。按鈕 `feed.addFirst`「記第一筆」沿用 | 一杯咖啡、一頓晚餐都算數。先記再說，不用想太多。 | 一杯咖啡、一顿晚餐都算数。先记再说，不用想太多。 | A coffee counts. So does a dinner. Log it first, think later. | コーヒー一杯でも夕食でも大丈夫。まず記録、考えるのはあとで。 | 輕鬆 |
| L2 | 阿正 | 第一筆提示卡 `firstRecordCard.headline`。沿用，不改 | 你們的第一筆。這是個開始，不是考試。 | 你们的第一笔。这是个开始，不是考试。 | Your first one together. This is a start, not a test. | 二人の最初の一件。テストじゃなくて、始まりだよ。 | 輕鬆 |
| L3a | 阿正 | 記完一筆後的 toast 副行（新）`shunxintang.lines.recorded[0]`。主行 `common.toast.recorded` 沿用 | 記好了，今天也辛苦了。 | 记好了，今天也辛苦啦。 | Logged. Nice work today. | 記録したよ。今日もおつかれさま。 | 輕鬆 |
| L3b | 阿正 | `shunxintang.lines.recorded[1]`（新） | 記好了，帳不會跑掉。 | 记好了，账不会跑。 | Logged. The numbers aren't going anywhere. | 記録したよ。数字は逃げないから。 | 輕鬆 |
| L3c | 阿正 | `shunxintang.lines.recorded[2]`（新） | 手快吧？記好了。 | 手快吧？记好了。 | Quick hands, right? Logged. | 手が早いでしょ。記録したよ。 | 輕鬆 |
| L4 | 角頭 | 載入中 `transactionFeed.loading` | 翻帳本中… | 翻账本中… | Flipping through the ledger… | 家計簿をめくっています… | 輕鬆 |
| L5 | 阿和 | 還沒有月回顧 `monthlyReview.index.emptyBody`。標題 `emptyHeading` 沿用 | 記滿一個月，回顧就會出現在這裡。到時候，我們一起回頭看。 | 记满一个月，回顾就会出现在这里。到时候，我们一起回头看。 | After a full month of records, the review shows up here. Then we'll look back together. | ひと月分の記録がたまると、ここに振り返りが届きます。そのときは、みんなで見てみましょう。 | 輕鬆 |
| L6 | 阿和 | 月回顧全螢幕的第一句（新）`shunxintang.lines.reviewOpen` | 這個月，我們一起走過來了。 | 这个月，我们一起走过来了。 | We made it through this month together. | この一か月も、一緒に歩いてきましたね。 | 溫和 |
| L7a | 阿和 | 記錄完一筆還款或收款之後（新）`shunxintang.lines.settled[0]`。**不跟金額、欠款同框** | 算清楚了，你們都辛苦了。 | 算清楚了，你们都辛苦了。 | All squared up. Well done, both of you. | 精算できました。ふたりとも、おつかれさま。 | 溫和 |
| L7b | 阿和 | `shunxintang.lines.settled[1]`（新）。「順心」的諧音，en 沒有對應，改寫成同樣的意思 | 帳清了，心也順了。 | 账清了，心也顺了。 | Books squared, mind at ease. | 家計簿もすっきり、気持ちもすっきり。 | 溫和 |
| L8 | 角頭 | 守護分頁還沒有保單 `assets.tabEmpty.guardianHint`。內容沿用現有句，只加「角頭說」，不多承諾功能 | 還沒有保單。角頭說，守護愛物的保障也可以一起記下。 | 还没有保单。角头说，守护爱物的保障也可以一起记下。 | No policies yet. Jiao-Tou says the coverage that guards your aibutsu can go here too. | まだ保険がありません。角頭いわく、愛物を守る保障もここに記録できます。 | 輕鬆 |
| L9 | 阿和 | 建好帳本、邀請對方的標題 `setup.invite.heading` | 帳本備好了，請對方進來坐 | 账本备好了，请对方进来坐 | The ledger's ready. Ask your partner to pull up a chair. | 家計簿の用意ができました。お相手をお迎えしましょう | 輕鬆 |

台詞的使用規則：
- L3 三句輪流，不要每一筆都出現；建議第一筆、之後每隔幾筆才出現一次。同一畫面不要同時有台詞和別的提示在講話。
- L7 不放在顯示欠款的畫面，只在記錄完成之後出現。
- 角色名牌與泡泡的位置、動態是 Daphne 的範圍，這裡只定字。

## 7. 品牌頁：landing 與登入頁

| # | 畫面／key | zh-TW | zh-CN | en | ja | 區 |
|---|---|---|---|---|---|---|
| P1 | `landing.madeBy`（新）主視覺旁的名牌，用 B2 | 順心堂出品 | 顺心堂出品 | Made by Shunxintang | 順心堂 制作 | 中性 |
| P2 | `landing.heroKicker`、`landing.taglineHtml`。**沿用，不改** | 兩個人，<br />一本帳。 | 两个人，<br />一本账。 | Two of you,<br />one ledger. | ふたりで、<br />ひとつの家計簿。 | 輕鬆 |
| P3 | `landing.bodyHtml`。**選項 A（建議）：沿用，不改**。理由見 §9 第 1 項 | 為伴侶與夫妻設計的共同記帳。<br />日子一天天記下來，回頭看會很暖。 | 为伴侣与夫妻设计的共同记账。<br />日子一天天记下来，回头看会很暖。 | A shared ledger for partners and couples. Day by day, looking back will feel warm. | 夫婦・カップルのための共有家計簿。<br />一日ずつ記していけば、振り返ったとき心が温かくなります。 | 輕鬆 |
| P3B | `landing.bodyHtml`。選項 B：換成一句話 | 陪兩個人一起把家裡的帳記下來、分清楚、回頭看。<br />順心堂出品。 | 陪两个人一起把家里的账记下来、分清楚、回头看。<br />顺心堂出品。 | Here for two people writing down the household money, splitting it clearly, and looking back together.<br />Made by Shunxintang. | ふたりの家計を一緒に書きとめて、きちんと分けて、振り返る。そのそばにいます。<br />順心堂 制作。 | 輕鬆 |
| P4 | `landing.f1Persona`（新）「雙人記帳」卡片下的一行，阿正。用 M4 | 阿正：先記再說，不用想太多。 | 阿正：先记再说，不用想太多。 | A-Zheng: Log it first. Think later. | 阿正：まず記録、考えるのはあとで。 | 輕鬆 |
| P5 | `landing.f3Persona`（新）「守護保險」卡片下的一行，角頭。用 M8 | 角頭：這筆，我看過了。 | 角头：这笔，我看过了。 | Jiao-Tou: I've looked at this one. | 角頭：この一件、見ておいた。 | 輕鬆 |
| P6 | `landing.f4Persona`（新）「記帳統計」卡片下的一行，阿和。用 M12 | 阿和：沒事沒事，我們慢慢算。 | 阿和：没事没事，我们慢慢算。 | A-He: No worries. We'll work it out, no rush. | 阿和：だいじょうぶ、ゆっくり数えよう。 | 輕鬆 |
| P7 | `signIn.madeBy`（新）登入頁底，用 B2。`signIn.tagline` 沿用 | 順心堂出品 | 顺心堂出品 | Made by Shunxintang | 順心堂 制作 | 中性 |

landing 的 `f1Title`～`f4Body`、`cta`、`ctaHint`、`trust*`、`footerTrust`、`faq` 都沿用，不改。`f2`（我們的愛物）不加台詞。`landing.f1Persona` 等是 P4～P6 的 key 前綴，位置與樣式由 Dev／Daphne 決定。

## 8. 正經區（#1658 第 9 項）

這些字串一律照原字，不加角色台詞，不開玩笑。這張表是「不要碰」的清單，套用順心堂口吻時請避開。

| 類別 | key（現有字串） | 處理 |
|---|---|---|
| 欠款 | `settlement.*`（我還多少？／記錄還款／記錄收款／金額不能超過欠款…）、`balanceHero.partnerOwesYou`／`youOwePartner`／`settleLabel`、`addSheet.statusPendingHint`、`landing.exampleCard*`（範例金額） | 照原字 |
| 刪除 | `common.deleteSoftDescription`、`common.toast.deleted`、`common.unsavedChanges.*`、`addSheet.deleteOne`／`deleteConfirmTitle`、`settlement.deleteOne`／`deleteConfirmTitle`、`deleteAccountButton.*`、`accountDeletionBanner.*`、`dashboard.shortcutPending.skipConfirm*` | 照原字 |
| 退出帳本 | `settings` 的「離開帳本」整段（`sectionTitle`／`leaveCta`／互換身份說明）、`postLeave.*`、`invite.soloLedgerNotice`、`invite.errors.alreadyInDuo`、`logoutButton.*` | 照原字 |
| 錯誤與同步失敗 | `errorPage.*`、`common.error`／`offlineError`、`signIn.authFailedNotice`／`appleFallbackHint`／`unreachableHint`、`invite.errors.*`、`errors.*`、`offlineBanner.*`、`offlinePage.*`、`nativeOfflinePage.*`、`notFoundPage.*`、`monthlyReview.errors.*`／`errorFooter`／`snapshotNotReady`、各表單的 `*.errors.*` | 照原字 |
| 付費 | `support.*`（請喝杯咖啡）、日後任何訂閱、購買、付費牆字串、`landing.faq` 的「要付費嗎？」答案 | 照原字 |
| 保單續期、到期、失效 | `assets.insuranceList.*` 與續期、失效的失敗訊息 | 照原字。這是我對「付費」的保守讀法，見 §9 第 5 項 |
| 溫和區 | 結算完成（L7）、月回顧（L5、L6） | 只寫好話 |

另外這幾組是信任或隱私宣稱，不在 Ray 的第 5 點之內，但理由是 claim-check，所以也不動：`trust.*`、`landing.trust*`、`privacyPage.*`、`termsPage.*`。

## 9. 要 Ray 定的地方（預設照建議做）

1. **landing 副文（P3）**：A 沿用現行「為伴侶與夫妻設計的共同記帳…」，只在旁邊加「順心堂出品」名牌；B 換成一句話。**建議 A**：一句話 #1658 指定給 About 與開場用；landing 副文的「伴侶與夫妻」是搜尋語意，換掉要連 SEO 一起看。
2. **日文讀音**：國語讀音（シュンシンタン、アージェン、ジャオトウ、アーフー）或日文音讀（じゅんしんどう）。**建議國語**，跟 en 的 pinyin 同一套，也避開「アホ」。
3. **出品方「有種智慧實驗室」的 en／ja 寫法**（A17）：目前不知道有沒有官方英文名。**建議先保留中文原名加標語 Kind of wisdom, kind of love.**，不自己造英文名。
4. **舊的「薪水日」想法卡**：新介紹頁沒有位置。**建議不進介紹頁**，改放在定期收入卡的說明，另開票。
5. **「付費」的範圍**：我把保單續期、到期的字串也歸正經區（因為牽涉保費）。沒回就照這樣做。

這五項不卡 PR 與母語審閱：預設都已寫進表裡。

## 10. 自查

- 全形與半形：zh-TW、zh-CN、ja 的句子不含半形逗號與句號；en 不含全形標點。
- 感嘆號與禁用詞：四語都沒有「！」「!」，沒有「管理／追蹤／監控」及 en／ja 對應詞。
- 名字：zh-CN 全部簡體；en 只出現 A-Zheng／Jiao-Tou／A-He；ja 第一次出現有讀音。
- 已寫的是文案，沒有改 code，也沒有驗證 App 內的實際顯示。
- 母語審閱（en／ja／zh-CN）尚未做。
