/** Base copy shape for all /migrate/<source> pages.
 *  `comparison` has moved to lib/migrate/sources.ts (#852).
 *  Optional fields are source-specific extras — `intro` is the per-source
 *  objective background callout (#940: verified competitor facts only),
 *  only spendee has `formatHint*`, only cwmoney has `templateDownload*`. */
export type MigrateBasePageCopy = {
  heroKicker: string
  heroTitle: string
  heroSubtitle: string
  /** HowTo JSON-LD name/description when they must differ from the visible
   *  hero (#1926). Absent → HowTo uses heroTitle/heroSubtitle. */
  howToName?: string
  howToDescription?: string
  /** Objective background paragraph rendered above differentiators. */
  intro?: string
  differentiators: readonly [
    { title: string; body: string },
    { title: string; body: string },
    { title: string; body: string },
  ]
  stepsHeading: string
  step1: string
  step2: string
  step3: string
  /** spendee only — CSV column hint rendered inside step 1 */
  formatHintLabel?: string
  formatHintHeaders?: string
  formatHintNote?: string
  /** cwmoney only — Excel template download rendered inside step 2 */
  templateDownloadLabel?: string
  templateNote?: string
  /** At least 4 — every source has that many; a source can carry a 5th
   *  (e.g. simple-daily-money's "原本買的 VIP 怎麼辦" #1414) without the
   *  other sources needing one too. */
  faq: readonly [
    { question: string; answer: string },
    { question: string; answer: string },
    { question: string; answer: string },
    { question: string; answer: string },
    ...{ question: string; answer: string }[],
  ]
}

/** One `/onboarding` philosophy card (#1163). */
export type OnboardingCardCopy = {
  /** Card label after the `01 / 05 ·` counter. */
  eyebrow: string
  quote: readonly string[]
  subtitle: string
}

/** #1921 diagram cards on /features/shortcuts. Every label is a word from the same step's `body`
 *  (tests/feature-shortcuts-art-1921.test.tsx), so the diagram can't drift from the instructions. */
export type ShortcutArt =
  | { kind: 'wallet'; path: string; heading: string; option: string; toggles: readonly string[] }
  | { kind: 'action'; search: string; action: string }
  | { kind: 'fields'; amount: string; note: string; category: string }
  /** `hot`: index of the row to point at. */
  | { kind: 'notify'; rows: readonly string[]; hot: number }

export type Translations = {
  signIn: {
    tagline: string
    continueWithGoogle: string
    continueWithApple: string
    /** Shown on /sign-in when the OAuth callback bounced back with
     *  `?error=auth_failed`. Sign-in tone — state what happened and that
     *  retrying is fine; no alarm, no exclamation. (#973) */
    authFailedNotice: string
    /** Shown on /sign-in after the iOS Apple native sheet failed and the
     *  browser fallback also ended without signing in (#1552). Names Google as
     *  the other way in, and says plainly that an Apple-created ledger does not
     *  carry over — there is no identity linking. Sign-in tone, no exclamation. */
    appleFallbackHint: string
    /** Shown on /sign-in when the iOS Apple sign-in got no answer from the
     *  auth server (#1845; seen from mainland China, retrying later works).
     *  Says what happened and that waiting is enough — no blame on the user's
     *  network, no alarm. Sign-in tone, no exclamation. */
    unreachableHint: string
    /** Shown while an OAuth attempt is in flight (#1083). On the native
     *  shells the sign-in page stays mounted underneath the in-app browser,
     *  so without a curtain the user returns to a fully interactive form and
     *  can fire a second attempt into the first one's redirect. Sign-in tone —
     *  quiet, present tense, no exclamation. */
    signingIn: string
    termsPrefix: string
    termsLink: string
    termsAnd: string
    privacyLink: string
    /** Trailing copy after the privacy link. Empty for languages whose
     *  sentence ends naturally on the noun (en, zh-TW, zh-CN); populated
     *  for SOV languages that need a trailing verb particle (ja). */
    termsSuffix: string
    /** Left-column about narrative on /sign-in (#416). First-person from Ray.
     *  Each section has a long-tail SEO H2 heading + 2–4 body paragraphs;
     *  s5 ends with a short standalone punchline (last array item). */
    about: {
      s1Heading: string
      s1Body: string[]
      s2Heading: string
      s2Body: string[]
      s3Heading: string
      s3Body: string[]
      s4Heading: string
      s4Body: string[]
      s5Heading: string
      s5Body: string[]
      s6Heading: string
      s6Body: string[]
      s7Heading: string
      s7Body: string[]
      /** Quiet footer line shown under the featured article — signals that
       *  Futari has more stories rotating in on future visits. The literal
       *  number ("6") refers to the count of non-featured sections; if the
       *  total section count moves away from 7, update this string in all
       *  4 locales. */
      moreStoriesHint: string
    }
    /** Right-column 4 feature highlight cards on /sign-in (#417).
     *  Scene-style titles (not feature-list titles), one short body each. */
    features: {
      c1Title: string
      c1Body: string
      c2Title: string
      c2Body: string
      c3Title: string
      c3Body: string
      c4Title: string
      c4Body: string
    }
    blog: {
      /** Section heading above the dev-log article list (issue #460). */
      heading: string
      /** Disclosure label that reveals the dev-log entries past the first five (#1524). */
      more: string
    }
    /** sr-only suffix appended to the "Futari" H1 for screen-reader / SEO context (#467). */
    srTagline: string
    /** sr-only paragraph below the visible tagline describing the app (#467). */
    srDescription: string
    /** Accessible names (`aria-label`) for the about and feature-card
     *  landmark sections on /sign-in. Read aloud by screen readers, never
     *  rendered — they used to be hard-coded English in every locale. (#1161) */
    aboutLabel: string
    featuresLabel: string
    /** Quiet secondary entry below the OAuth button on /sign-in that lets
     *  unauthenticated visitors add Futari to their home screen (#540).
     *  Android taps `cta` → fires the captured beforeinstallprompt; iOS
     *  expands `iosStep1` + `iosStep2` inline (no programmatic API). */
    installHint: {
      cta: string
      /** Step 1 text — paired with the share icon by the component. */
      iosStep1: string
      /** Step 2 text — paired with the home icon by the component. */
      iosStep2: string
    }
  }

  landing: {
    /** ALL CAPS small kicker shown above the giant tagline on desktop. */
    heroKicker: string
    /** Tagline as inline HTML — uses `<br />` to break.
     *  Mobile renders this twice (once as the headline, once larger);
     *  desktop renders it once as the giant 96px headline. */
    taglineHtml: string
    /** Hero body copy — supports inline `<br />`. */
    bodyHtml: string
    /** Primary CTA label — appears in top nav (desktop), hero, and
     *  must keep <= ~6 characters in CJK for the mobile pill. */
    cta: string
    /** Caption under mobile CTA, e.g. 「免費 · 兩人一本帳 · 用 Google 或 Apple 繼續」 */
    ctaHint: string
    /** Secondary desktop CTA — sign-in link for returning users. Swaps to
     *  `useWebVersion` when the primary CTA is the Google Play link
     *  (`playStoreCta`, Android browsers; #1413, #1901). */
    alreadyHaveAccount: string
    /** Primary-CTA label for an iPhone/iPad browser visitor (#1413), replacing
     *  #1333's `appStoreNote`: the CTA itself now links out to the App Store,
     *  rather than a secondary footnote beside a web-first CTA. Never shown
     *  inside the iOS native shell (Apple Guideline 3.1.1 — same runtime gate
     *  as `components/KofiWidget.tsx`). */
    appStoreCta: string
    /** Mobile hint under `appStoreCta` — the default `ctaHint` describes the
     *  sign-in flow, which is wrong once the CTA points at the App Store. */
    appStoreCtaHint: string
    /** Primary-CTA label for an Android browser visitor (#1901, replacing the
     *  #1413/#1648 closed-test `androidBetaCta`): links out to Google Play
     *  (`lib/visitorPlatform.ts#PLAY_STORE_URL`). Never shown inside either
     *  native shell. Copy is Aria's proposal, pending Ray's approval. */
    playStoreCta: string
    /** Mobile hint under `playStoreCta`, also shown under the Play badge: the
     *  app is only listed in Taiwan, and Play shows everyone else a "not
     *  available in your country" page. Remove when more countries open. */
    playStoreCtaHint: string
    /** Alt text of the official Google Play badge image (#1901): the words
     *  printed on that locale's badge, verbatim — not a translation of ours. */
    playBadgeAlt: string
    /** One line next to the desktop QR code (#1906). The QR goes to `/get`,
     *  which sends iPhone and Android alike to their store, so it says
     *  "phone", not "iPhone". Awaiting Ray's copy approval. */
    downloadQrCaption: string
    /** Accessible name of the desktop QR code image (#1906). */
    downloadQrAlt: string
    /** Google's trademark attribution, required on any page showing the badge.
     *  English in every locale on purpose (Google's wording); don't translate. */
    playTrademark: string
    /** Alt text of the official App Store badge image (#1930): the words
     *  printed on that locale's badge, verbatim — not a translation of ours. */
    appStoreBadgeAlt: string
    /** Apple's trademark attribution for the App Store badge (#1930).
     *  English in every locale on purpose, like `playTrademark`; don't translate. */
    appStoreTrademark: string
    /** Dismissible launch banner at the top of the landing (#1901). `text` is
     *  plain, `link` is the Play link that follows it, `closeAria` labels the ✕.
     *  Shown until `PLAY_LAUNCH_BANNER_LAST_DAY` (lib/playLaunchBanner.ts). */
    launchBanner: {
      text: string
      link: string
      closeAria: string
    }
    /** Secondary link shown instead of `alreadyHaveAccount` when the primary
     *  CTA is `playStoreCta` (#1413, #1901) — that CTA isn't a returning-user
     *  sign-in, so this offers the web app as the alternative instead. */
    useWebVersion: string
    /** Trust pills next to the desktop CTA (compact variant of `<TrustSection>`). */
    trustEncrypted: string
    trustFree: string
    /** Device-availability trust pill. Kept in sync with reality (#1333):
     *  the iPhone app is on the App Store and, since #1901 (2026-11-02), the
     *  Android app is on Google Play (Taiwan only). Don't list a platform
     *  whose store listing doesn't exist. */
    trustPwa: string
    /** Full trust section (#538) — shown between Features and footer. The
     *  compact variant above stays available via `<TrustSection variant="compact">`
     *  for reuse elsewhere; landing renders the `full` variant which uses these. */
    trust: {
      /** One-line narrative above the three trust cards. */
      narrative: string
      encryption: { title: string; body: string }
      portability: { title: string; body: string }
      forever: { title: string; body: string }
    }
    /** Features section. */
    featuresKicker: string
    featuresTitle: string
    /** HTML body shown on desktop only, can contain `<br />`. */
    featuresSubtitleHtml: string
    f1Title: string
    f1Body: string
    f2Title: string
    f2Body: string
    f3Title: string
    f3Body: string
    f4Title: string
    f4Body: string
    /** Migrate section (#613) — three locale-aware links to /migrate/* between
     *  the full trust section and the footer. Strengthens internal link graph
     *  for SEO and gives visitors arriving from another tool a clear next step.
     *  Tone: 溫和見證者 — "搬過來 / 帶過來" verbs, no exclamation marks. */
    migrateSection: {
      /** ALL CAPS kicker shown above the section title. */
      kicker: string
      /** Section heading. */
      title: string
      /** One-line subtitle. */
      subtitle: string
      /** Per-source card title + body. */
      honeydueTitle: string
      honeydueBody: string
      spendeeTitle: string
      spendeeBody: string
      cwmoneyTitle: string
      cwmoneyBody: string
      /** Link to the /migrate hub listing every source guide (#939). */
      seeAll: string
    }
    /** Use-case section (#851) — three locale-aware links to /use-case/* on the
     *  landing page. Positioned after the migrate section to strengthen internal
     *  link graph for situational-keyword SEO. Tone: 陪伴，not 管理. */
    useCaseSection: {
      kicker: string
      title: string
      subtitle: string
      cohabitationTitle: string
      cohabitationBody: string
      newlywedsTitle: string
      newlywedsBody: string
      petOwnersTitle: string
      petOwnersBody: string
      /** Link to the /use-case hub listing every situation (#1057). The landing
       *  keeps three cards; the remaining seven live one click away rather than
       *  turning this section into a link wall. */
      seeAll: string
    }
    /** Footer trust note. */
    footerTrust: string
    /** #1724 — quiet link under the feature list to /features/outing; anchor carries the outing search phrase. */
    featuresOutingLink: string
    /** #1724 — footer link to /features/outing. */
    footerOutingLink: string
    /** #1908 — home-page line under the feature list to /features/shortcuts (iPhone browser and desktop only). */
    featuresShortcutsLink: string
    /** #1908 — footer link to /use-case; same label as the use-case hub's breadcrumbLabel. */
    footerUseCaseLink: string
    /** #1908 — footer link to /features/shortcuts; same label as featureShortcuts.breadcrumbLabel. */
    footerShortcutsLink: string
    /** schema.org `name` for WebSite + SoftwareApplication JSON-LD (#467). */
    jsonLdAppName: string
    /** schema.org `alternateName` array for WebSite + SoftwareApplication (#467). */
    jsonLdAlternateNames: readonly string[]
    /** schema.org SoftwareApplication `description` (#467). */
    jsonLdAppDescription: string
    /** schema.org SoftwareApplication `featureList` (#467). */
    jsonLdFeatureList: readonly string[]
    /** 「兩個人一起記」三步區塊（#1907）：標題、三步、底下一行小字。文案出自 Aria 的留言（issuecomment-6611192196）。 */
    stepsTitle: string
    steps: readonly { title: string; body: string }[]
    stepsNote: string
    /** 首頁常見問題區塊標題（#1907）；沿用 use-case／migrate 頁既有的 faqHeading。 */
    faqTitle: string
    /** 首頁常見問題：頁面上的問答與 FAQPage JSON-LD 共用這一份（#1907），
     *  題目與答案逐字相同，tests/landing-faq.test.tsx 護著。 */
    faq: readonly { question: string; answer: string }[]
    /** Decorative PhonePreview mock (desktop hero) — not real data (#467). */
    phoneMockBalanceCaption: string
    phoneMockBalancePeriod: string
    phoneMockFeed1Title: string
    phoneMockFeed1Sub: string
    phoneMockFeed2Title: string
    phoneMockFeed2Sub: string
    phoneMockFeed3Title: string
    phoneMockFeed3Sub: string
    /** Mobile example card under the sign-in link (#1852): one expense plus how it
     *  splits. Demo data, the card is built from real components. The amounts
     *  live inside the strings because the figures differ per locale. */
    exampleCardTitle: string
    exampleCardSub: string
    exampleCardAmount: string
    exampleCardResult: string
    /** Visually hidden figcaption — the one sentence a screen reader gets. */
    exampleCardCaption: string
  }

  /** Wayfinding strings shared by every brand page (landing, sign-in,
   *  use-case, migrate, legal) — #1523. */
  brand: {
    /** First focusable element: skip link to <main id="main">. */
    skipToMain: string
    /** Accessible name of the wordmark link back to the locale home. */
    homeLabel: string
    /** aria-label of the visible breadcrumb <nav>. */
    breadcrumbLabel: string
  }

  common: {
    cancel: string
    save: string
    /** Edit-mode submit label. Distinct from `save` so create-vs-edit CTAs
     *  read semantically (create = "save / jot it down", edit = "update"). */
    update: string
    saving: string
    processing: string
    delete: string
    /** Default confirm-button label used by `ConfirmModal` when the caller
     *  doesn't override `confirmLabel`. Generic affirmative — destructive
     *  modals pass an explicit verb (e.g. `t.common.delete`). */
    confirm: string
    /** "Done" — used by sheet headers that submit on tap (e.g. EditTextSheet
     *  iOS-style header right action). Distinct from `save` because some
     *  contexts read better as "Done" than as "Save". */
    done: string
    me: string
    partner: string
    /** #1782 — the system's label for a person whose name slot is marked
     *  as left (account deletion, #1619 hide-my-name, a tombstone). Shown
     *  only for a marked slot (lib/leftPartnerLabel.ts), never matched
     *  against a name; the four values are also the reserved names
     *  (lib/reservedDisplayName.ts). No gender, no "account deleted". */
    leftPartnerLabel: string
    you: string
    all: string
    error: string
    /** Shown when a server action fails because the device has no network.
     *  Detected by `describeError` in lib/errors.ts. Soft phrasing — Futari
     *  treats network loss as a temporary state, not an error to apologize for. */
    offlineError: string
    back: string
    edit: string
    shared: string
    /** #1579 / #1588 — a person who left the ledger (rule / pending card payer or recipient). */
    formerPartner: string
    none: string
    deleteSoftDescription: string
    /** Short transient toasts. `recorded` and `updated` carry the amount
     *  inline via `{amount}` (caller passes formatLedgerAmount, symbol included); `deleted` is a flat acknowledgement. Surfaced
     *  by Dashboard.handleMutated for every successful create / edit / delete. */
    toast: {
      recorded: string
      updated: string
      deleted: string
    }
    /** Generic wizard-step navigation labels (#632). Reused across the CSV
     *  import wizard and any future multi-step flows. Distinct from
     *  `common.back` ("返回" / header back) — these carry step-sequence
     *  semantics ("上一步" / "next step"). */
    navigation: {
      next: string
      back: string
      confirm: string
      cancel: string
      retry: string
    }
    /** Discard confirmation shown when a form sheet with unsaved input is
     *  dismissed by backdrop tap / Escape / system Back (#1183). The sheet's
     *  own 取消 button closes without asking. */
    unsavedChanges: {
      title: string
      description: string
      discard: string
      keepEditing: string
    }
  }

  splitType: {
    even: string
    allMine: string
    allPartners: string
    mine: string
    theirs: string
    weighted: string
  }

  category: {
    dining: string
    clothing: string
    housing: string
    transit: string
    education: string
    entertainment: string
    health: string
    financial: string
    other: string
    settle: string
  }

  incomeCategory: {
    salary: string
    bonus: string
    maturity: string
    dividend: string
    survival_annuity: string
    claim: string
    gift: string
    refund: string
    sidehustle: string
    other: string
  }

  feed: {
    header: string
    noFiltered: string
    noRecordsTitle: string
    noRecordsHint: string
    addFirst: string
    noIncome: string
    noFilteredAddHint: string
  }

  firstRecordCard: {
    headline: string
    dismiss: string
    closeAriaLabel: string
  }

  modeToggle: {
    expense: string
    income: string
  }

  payerToggle: {
    label: string
  }

  dashboard: {
    /** #1536 — cards an iOS Shortcut left in 待確認; only their owner sees them. */
    shortcutPending: {
      sectionLabel: string
      primaryAction: string
      editAction: string
      /** The only action on a card with no note: edit first, then record. */
      editOnlyAction: string
      skipAction: string
      noNoteHint: string
      skipConfirmTitle: string
      skipConfirmDescription: string
      /** Template with `{n}` placeholder. */
      expandAll: string
      collapse: string
    }
    /** ContinuityRow under the hero (#1364): the always-there ways into
     *  月回顧 and 旅行. `{month}` is an Intl month name ('8月' / 'August'). */
    continuity: {
      reviewTitle: string
      reviewLatest: string
      reviewReturn: string
      reviewEmpty: string
      reviewAriaLatest: string
      reviewAriaLatestNew: string
      reviewAriaIndex: string
      tripTitle: string
      tripEmpty: string
      tripAria: string
    }
    /** #1851 — one-line summary standing in for the pending stacks until tapped.
     *  `{n}` is the number of cards behind it (expense + shortcut, or income). */
    pendingSummary: { one: string; other: string }
    /** Solo expense hero. `{month}` is the locale's own month name, resolved
     *  at render with Intl (「9月」/ "September"), never string-concatenated. */
    soloHero: {
      monthLabel: string
      /** `{count}` = number of expense records in the month; en needs one/other. */
      countLabel: { one: string; other: string }
    }
    addExpense: string
    addIncome: string
    filterLabel: string
    filterAriaLabel: string
    /** Split dual-toggle on Dashboard L3 — drives the `burden` dim (who
     *  actually bears the cost), NOT raw split_type. */
    burdenMe: string
    burdenPartner: string
    /** `role="group"` names for the L3 payer / burden dual-toggles (#1197). */
    payerFilterAriaLabel: string
    burdenFilterAriaLabel: string
    /** Issue #367 — contextual surface shown when there's an active trip. */
    /** First-use floating label hints below the BrandHeader icon buttons (#765).
     *  Shown once per device (localStorage), auto-dismiss after 3.5 s. */
    headerHint: {
      trip: string
      settings: string
    }
    activeTripBanner: {
      /** Small kicker above the trip name, e.g. "旅行進行中". */
      kicker: string
      /** Single trip secondary line — `{date}` is the trip start date. */
      singleStartedAt: string
      /** Single trip secondary line with a currency symbol —
       *  `{date}` start date, `{currency}` symbol like "NT$" / "¥". */
      singleStartedAtWithCurrency: string
      /** Aria label for the single-trip card link — `{name}` trip name. */
      singleAriaLabel: string
      /** Heading when N > 1 trips are active — `{count}` the count. */
      multipleHeading: { one: string; other: string }
      /** CTA line under the multi-trip heading. */
      multipleCta: string
      /** Aria label for the multi-trip card link — `{count}` the count. */
      multipleAriaLabel: string
      /** Single-line CTA shown when there are no active trips. */
      emptyCta: string
      /** Aria label for the ✈ add-trip button. */
      addAriaLabel: string
      /** Aria label for the − collapse toggle. */
      collapseAriaLabel: string
      /** Aria label for the + expand toggle. */
      expandAriaLabel: string
    }
  }

  balanceHero: {
    monthlyIncome: string
    countLabel: string
    /** Measure word rendered after the entry count (e.g. "5 筆").
     *  Empty for languages without a counter word (en); populated for
     *  CJK languages (zh-TW 筆 / zh-CN 笔 / ja 件). Callers gate the
     *  leading space on truthiness, so empty cleanly omits the suffix. */
    countSuffix: string
    recent: string
    noRecord: string
    manage: string
    settleAriaLabel: string
    /** Visible text label on the settle button (next to the ⇄ icon). */
    settleLabel: string
    partnerOwesYou: string
    youOwePartner: string
    currentlyEven: string
    currentlyLabel: string
    /** Toggle label for the settled-only balance view (issue #164). */
    modeSettledLabel: string
    /** Toggle label for the include-pending balance view (issue #164). */
    modeIncludePendingLabel: string
    /** Aria label for the settled/include-pending toggle. */
    modeToggleAriaLabel: string
    /** Aria labels for the hero's +/− collapse toggle (#1197). */
    expandAriaLabel: string
    collapseAriaLabel: string
  }

  /** Invite-link sharing strings. Named for the dashboard banner that used to
   *  own them (#1118 deleted it); the only caller now is Settings → 成員. */
  soloBanner: {
    generating: string
    sharedAndCopied: string
    copied: string
    /** Web Share API title — deliberately generic, no group/inviter name (privacy). */
    shareTitle: string
    /** Web Share API text — deliberately generic, no group/inviter name (privacy). */
    shareText: string
  }

  addSheet: {
    title: string
    titleEdit: string
    amount: string
    descPlaceholder: string
    /** Aria label for the description-autocomplete suggestion listbox. */
    descSuggestions: string
    category: string
    assetLink: string
    splitMethod: string
    date: string
    notesLabel: string
    notesPlaceholder: string
    statusLabel: string
    statusSettled: string
    statusPending: string
    /** Subtle hint shown under the toggle when 'pending' is selected, explaining
     *  the row is excluded from the shared balance until promoted to settled. */
    statusPendingHint: string
    deleteOne: string
    deleteConfirmTitle: string
    /** Label for the currency selector (#68). */
    currency: string
    /** Label for the trip selector (#42). */
    trip: string
    /** "No trip" option in the trip selector. */
    noTrip: string
    errors: {
      amountRequired: string
      /** {max} = formatted MAX_AMOUNT ceiling. */
      amountTooLarge: string
      descriptionRequired: string
      noPartner: string
    }
  }

  compactRow: {
    /** Small badge appended to a transaction row when its status is 'pending'. */
    pendingBadge: string
    /** Transaction row payer label — viewer paid (settlement). */
    iSettled: string
    /** Transaction row payer label — partner paid (settlement). `{name}` = partner displayName. */
    partnerSettled: string
    /** Settlement row label when it's an ended outing's fold-back (no direction). */
    outingSettled: string
    /** Trip summary record description. `{name}` = trimmed trip name. */
    tripSettledRecord: string
    /** Trip summary record description when the trip name is empty or whitespace. */
    tripSettledRecordUnnamed: string
    /** Transaction row payer label — viewer paid (income). */
    youIncome: string
    /** Transaction row payer label — partner paid (income). `{name}` = partner displayName. */
    partnerIncome: string
    /** Transaction row payer label — viewer paid (expense). */
    youPaid: string
    /** Transaction row payer label — partner paid (expense). `{name}` = partner displayName. */
    partnerPaid: string
    /** Abbreviation suffix for trillions (兆). */
    trillion: string
    /** Abbreviation suffix for hundred millions (億). */
    hundredMillion: string
  }

  transactionFeed: {
    /** Load-more button while fetching. */
    loading: string
    /** Load-more button idle state. */
    loadMore: string
    /** End-of-feed sentinel shown when there are no more pages. */
    endOfFeed: string
    /** Aria-label on the error toast close button. */
    closeAriaLabel: string
    /** Fallback description for settlement rows (when note is absent). */
    settlementFallback: string
  }

  partnerToast: {
    /** Realtime toast — partner added an expense record. `{name}` = partner displayName. */
    recordedExpense: string
    /** Realtime toast — partner added an income record. `{name}` = partner displayName. */
    recordedIncome: string
  }

  bottomNav: {
    home: string
    records: string
    assets: string
    settings: string
    /** Aria-label for the floating add button. */
    addAriaLabel: string
    /** Aria-label for the nav landmark itself (screen-reader-only). */
    navAriaLabel: string
  }

  miniCalendar: {
    /** Aria-label for the "previous month" nav button. */
    prevMonth: string
    /** Aria-label for the "next month" nav button. */
    nextMonth: string
    /** Aria-label for the "previous year" nav button. */
    prevYear: string
    /** Aria-label for the "next year" nav button. */
    nextYear: string
    /** Aria-label for the "previous decade" nav button. */
    prevDecade: string
    /** Aria-label for the "next decade" nav button. */
    nextDecade: string
    /** Aria-label for the month-picker trigger in day view. */
    selectMonth: string
    /** Aria-label for the year-picker trigger in month view. */
    selectYear: string
    /** Aria-label for the split-ratio slider. */
    splitRatioAriaLabel: string
    /** Title in day view. `{year}` and `{month}` are replaced. */
    dayViewTitle: string
    /** Title in month view. `{year}` is replaced. */
    monthViewTitle: string
    /** Single month cell label. `{month}` is replaced (1–12). */
    monthLabel: string
    /** Weekday header labels, Sunday first. Array of 7 strings. */
    weekdays: string[]
  }

  splitTypeSelector: {
    /** Aria-label for the radiogroup wrapper. */
    groupAriaLabel: string
    /** Aria-label for the ratio slider. */
    ratioAriaLabel: string
    /** Sub-label when weighted ratio is 50/50 and amount is 0. */
    evenSub: string
    /** Sub-label when viewer paid, weighted, amount > 0. `{amount}` replaced. */
    partnerOwesYouAmount: string
    /** Sub-label when partner paid, weighted, amount > 0. `{amount}` replaced. */
    youOwePartnerAmount: string
    /** Sub-label when ratio is not 50/50 and amount is 0. `{me}` and `{other}` replaced. */
    ratioNoAmount: string
    /** Sub-label for all_mine when viewer paid. */
    allMineSelfPaid: string
    /** Sub-label for all_mine when partner paid. */
    allMinePartnerPaid: string
    /** Sub-label for all_theirs when viewer paid and amount is 0. */
    allTheirsNoAmount: string
    /** Sub-label for all_theirs when partner paid and amount is 0. */
    allTheirsPartnerNoAmount: string
    /** Sub-label for all_theirs when viewer paid, amount > 0. `{amount}` replaced. */
    allTheirsYouPaid: string
    /** Sub-label for all_theirs when partner paid, amount > 0. `{amount}` replaced. */
    allTheirsPartnerPaid: string
    /** Me ratio label. `{ratio}` replaced. */
    meRatio: string
    /** Partner ratio label. `{ratio}` replaced. */
    partnerRatio: string
    /** Button to snap the weighted ratio back to the group default (#902). */
    resetToDefault: string
  }

  pendingIncomeStack: {
    /** Section heading above the pending income cards. */
    heading: string
    /** Collapse button label (when expanded). */
    collapse: string
    /** Expand button label. `{count}` replaced with remaining hidden count. */
    expand: string
  }

  pendingIncomeCard: {
    /** Primary confirm button label. */
    confirm: string
    /** Edit button label. */
    edit: string
    /** Skip button label. */
    skip: string
    /** Skip confirm modal title. `{date}` and `{name}` replaced. */
    skipTitle: string
    /** Skip confirm modal body. */
    skipDescription: string
    /** Error fallback when confirm fails. */
    confirmError: string
    /** Error fallback when skip fails. */
    skipError: string
  }

  logoutButton: {
    /** Button label when idle. */
    label: string
    /** Button label while signing out. */
    pending: string
    /** Confirm modal title. */
    title: string
    /** Confirm modal description. */
    description: string
  }

  deleteAccountButton: {
    /** Button label when idle. */
    label: string
    /** Button label while the request is processing. */
    pending: string
    /** Confirm modal title. */
    title: string
    /** Confirm modal description. */
    description: string
  }

  accountDeletionBanner: {
    /** Non-blocking strip message. `{date}` replaced with the scheduled removal date. */
    message: string
    /** Cancel-deletion button label. */
    cancel: string
  }

  shellUpdateNotice: {
    /** Non-blocking strip shown only inside a native shell older than
     *  `MIN_SHELL_VERSION`. Neutral and dismissible — the app still works. */
    message: string
    /** Accessible label for the ✕ dismiss button. */
    dismissAriaLabel: string
  }

  splitRatioSection: {
    /** Inline label suffix for viewer. `{name}` replaced with displayName. */
    meSuffix: string
    /** Inline label suffix for partner. `{name}` replaced with displayName. */
    partnerSuffix: string
    /** Accessible name for the default split-ratio slider (#1172). */
    ariaLabel: string
  }

  errorPage: {
    /** Retry button label. */
    retry: string
    /** Generic subtitle asking the user to try again. */
    subtitle: string
    /** Title for the dashboard error page. */
    dashboard: string
    /** Title for the records error page. */
    records: string
    /** Title for the settings error page. */
    settings: string
    /** Title for the trips error page. */
    trips: string
    /** Title for the assets error page. */
    assets: string
    /** Title for the monthly review error page. */
    review: string
    /** Label preceding the error digest, e.g. "錯誤代碼: abc123". */
    refLabel: string
  }

  assetListItem: {
    /** Badge label for savings-type insurance assets. */
    savingsBadge: string
    /** Small label above the monthly amount column. */
    thisMonth: string
    /** #1323 — label for the same money line when viewing a past (closed) chapter;
     *  swaps in for `thisMonth` and shows the chapter total instead. */
    thisChapter: string
    /** #1174 — accessible name for the masked plate chip (the ●●● glyphs are not a name). */
    plateMaskedAriaLabel: string
    /** #1173 — Template with `{date}`. */
    lastRefuel: string
    /** #1173 — Template with `{years}` and `{months}`. */
    childAge: string
    /** #1173 — Template with `{years}`. */
    petAge: string
    /** #1326 — Template with `{months}`, for pets under 1 year (petAge would show `0 歲`). */
    petAgeMonths: string
    /** Pet born within the last month (#1326). */
    petAgeUnderOneMonth: string
    birthdayThisMonth: string
    /** #1173 — Template with `{days}` (rendered emphasised, so keep it a standalone token). */
    plantCompanionDays: string
    /** Section / switcher group labels for insurance assets by kind. */
    insuranceGroups: {
      shortTermProtection: string
      longTermProtection: string
      savings: string
    }
  }

  /** Trip list page (#42). */
  tripList: {
    /** Page heading at the top of /trips. */
    title: string
    /** Soft subtitle under the page title. */
    subtitle: string
    /** Section label above the active trips list. */
    sectionActive: string
    /** Section label above the past / ended trips list. */
    sectionPast: string
    /** Inline tag appended after the date range on past rows. */
    endedTag: string
    /** Date range "{startDate} 起,進行中" — `{startDate}` is the trip start ISO date. */
    dateRangeActive: string
    /** Aria label for the back link in the page header (where applicable). */
    backAriaLabel: string
    /** Empty-state copy when the group has no trips at all. */
    empty: {
      heading: string
      body: string
    }
  }

  /** 出遊 (Group Outing) list page. */
  outingList: {
    title: string
    subtitle: string
    sectionActive: string
    sectionPast: string
    endedTag: string
    /** Participant count tag on a list row. `{count}` = number of participants. */
    countTag: { one: string; other: string }
    addCta: string
    /** 我參與的出遊 (#1558): other ledgers' outings the user joined. */
    participating: { title: string; hint: string }
    empty: { heading: string; body: string }
  }

  /** 出遊 detail + sheets. */
  outing: {
    participantsLabel: string
    transfersLabel: string
    /** "{from} → {to}" transfer row. */
    transferRow: string
    allSettled: string
    expensesLabel: string
    /** "{name} 付" payer tag. */
    paidByTag: string
    /** "{count} 人" split-count tag. */
    splitCountTag: { one: string; other: string }
    untitledExpense: string
    emptyExpenses: string
    addExpense: string
    addParticipant: string
    settle: string
    endOuting: string
    endedNote: string
    /** "結束後你們倆的 {amount} 會折回主帳本。" */
    coupleFoldNote: string
    endConfirmTitle: string
    /** Note on the Settlement written when an ended outing folds the couple's
     *  mutual debt into the main ledger. `{name}` = outing name (bounded). */
    foldSettlementNote: string
    /** Participant name for a group member whose profile name is blank. */
    memberFallbackName: string
    endConfirmBody: string
    // ── #1558 admin side (dashboard) ──
    rename: string
    editExpense: string
    deleteExpense: string
    deleteExpenseConfirmTitle: string
    deleteExpenseConfirmBody: string
    settlementsLabel: string
    /** aria-label of a repayment row's delete; `{row}` = "A → B". */
    deleteSettlementAria: string
    deleteSettlementConfirmTitle: string
    /** `{row}` = "A → B", `{amount}` = formatted amount. */
    deleteSettlementConfirmBody: string
    share: {
      label: string
      hint: string
      copy: string
      copied: string
      /** Clipboard refused; the URL is on screen to select by hand. */
      copyFailed: string
      reset: string
      resetConfirmTitle: string
      resetConfirmBody: string
      resetConfirm: string
      resetDone: string
      /** #1727 — primary button: system share sheet, or copy message + link without one. */
      shareCta: string
      /** Prefilled share text; `{name}` = outing name. Goes into the friends' chat. */
      message: string
      /** No share sheet (Android shell, most desktops): message + link copied. */
      messageCopied: string
      qrShow: string
      qrHide: string
      qrHint: string
      qrAlt: string
      /** Under the participant list; `{n}` = friends' names nobody has picked. */
      unpicked: { one: string; other: string }
      reshare: string
    }
    participant: {
      /** Claim status under a participant's name (簡潔中性). */
      claim: { unclaimed: string; claimed: string; bound: string }
      removedTag: string
      /** "⋯" menu label; `{name}` = participant. */
      actionsAria: string
      release: string
      releaseConfirmTitle: string
      releaseConfirmBody: string
      remove: string
      removeConfirmTitle: string
      removeConfirmBody: string
    }
    form: {
      nameLabel: string
      namePlaceholder: string
      saveCreate: string
      payerLabel: string
      amountLabel: string
      splitLabel: string
      descriptionLabel: string
      participantNameLabel: string
      participantNamePlaceholder: string
      saveParticipant: string
      saveExpense: string
      settleFromLabel: string
      settleToLabel: string
      settleAmountLabel: string
      saveSettle: string
      confirmEnd: string
    }
  }

  /** Trip create/edit sheet (#42, #410). */
  tripSheet: {
    /** Sheet title for creating a new trip. */
    titleNew: string
    /** Sheet title for editing an existing trip. */
    titleEdit: string
    /** Bottom save button when creating. */
    saveNew: string
    /** Bottom save button when editing. */
    saveEdit: string
    errors: {
      /** Server fallback when createTrip throws without a message. */
      createFailed: string
      /** Server fallback when updateTrip throws without a message. */
      updateFailed: string
      /** Inline error under a custom row whose code is blank. */
      codeBlank: string
      /** Inline error when two rows have the same code. */
      codeDuplicate: string
      /** Inline error when any row's rate ≤ 0 — bound near the offending input. */
      rateInvalid: string
      /** Inline error under a rate input that is blank or non-positive. */
      rateInvalidInline: string
      /** Soft toast-style error when the user tries to exceed MAX_ENTRIES.
       *  `{max}` is the cap (5). */
      maxCurrencies: string
    }
    /** Label above the trip name input. */
    nameLabel: string
    /** Placeholder inside the trip name input. */
    namePlaceholder: string
    /** Label above the start date picker. */
    startDateLabel: string
    /** Label above the (optional) end date picker. */
    endDateLabel: string
    /** Inline alert under the date pair when end < start. */
    endBeforeStart: string
    /** Section heading above the currency picker. */
    currenciesSectionTitle: string
    /** One-line hint under the section heading explaining rate direction. */
    currenciesHint: string
    /** "{n} / {max}" pill in the section header. */
    currencyCountFormat: string
    /** Pill button to add a custom (non-preset) currency row. */
    addCustomCta: string
    /** Bottom-of-sheet reassurance about how trip-tagged expenses are routed. */
    footerNote: string
    /** Inline hint under the rate input showing the inverse direction.
     *  `{default}` is the base currency code. */
    rateInverseFormat: string
    /** Accessible name on the rate `<input type="number">` (visually the field
     *  has no standalone label, just the "1 {code} =" / "{baseCode}" chrome
     *  around it). `{code}` is the row's currency, `{baseCode}` the trip's
     *  base currency. */
    rateAriaLabel: string
    /** Pill on the base currency's header row — base is always present and
     *  is the trip's reference currency (no longer user-switchable). */
    basePill: string
    /** Soft note shown beneath a non-base currency row when there are already
     *  TripExpenses recorded against it. `{n}` is the count. Reassures that
     *  rate edits only affect future records. */
    usedCountNote: { one: string; other: string }
    customRow: {
      /** Aria label on the custom-row code input. */
      codeAriaLabel: string
      /** Placeholder text in the custom-row code input. */
      codePlaceholder: string
      /** Aria label on the custom-row display name input. */
      labelAriaLabel: string
      /** Placeholder text in the custom-row display name input. */
      labelPlaceholder: string
      /** Aria label on the × remove button. */
      removeAriaLabel: string
    }
    /** Localised display name for each preset currency code (the 4 codes are
     *  universal; the labels next to them are not). */
    presetLabels: {
      TWD: string
      CNY: string
      USD: string
      JPY: string
    }
  }

  /** Public outing share pages (#1558): /outing/<shareToken>, /outing/r/<outingId>. */
  outingPublic: {
    /** Generic page title / OG title. Same for every outing: no outing name (link previewers cache it). */
    metaTitle: string
    metaDescription: string
    whoAreYou: string
    whoAreYouHint: string
    /** "以「{name}」加入" — confirm button after picking a slot. */
    joinAs: string
    /** Under a slot someone already picked. */
    slotTakenHint: string
    notListed: string
    addSelfLabel: string
    addSelfPlaceholder: string
    addSelfSave: string
    /** Landing (share token, not joined yet) for an ended outing: no joining. */
    endedLanding: string
    /** Full view of an ended outing: read-only. */
    endedNote: string
    invalidTitle: string
    invalidBody: string
    /** /outing/r/<id> without a claim cookie or bound session. */
    noAccessTitle: string
    noAccessBody: string
    youTag: string
    bindTitle: string
    /** {name} = the slot this device claimed. */
    bindBody: string
    bindConfirm: string
    bindDismiss: string
    signUpTitle: string
    /** {name} = the viewer's slot. */
    signUpBody: string
    signUpCta: string
    /** #1728 — after the outing ends (溫和的見證者). No partner or relationship assumed: the friend may be single. */
    ledgerInviteTitle: string
    ledgerInviteBody: string
    ledgerInviteCta: string
    ledgerInviteDismiss: string
  }

  /** Trip detail page (#42). */
  tripDetail: {
    /** Empty-state copy when the trip is still active. */
    emptyActive: string
    /** Empty-state copy when the trip is already ended / read-only. */
    emptyEnded: string
    /** Section heading above the multi-currency breakdown table. */
    currencyBreakdown: string
    /** Suffix after currency-bucket row count, e.g. "3 筆". */
    recordsSuffix: string
    /** Section heading above the per-side paid/share cards. */
    perSideContribution: string
    /** Card label for "you paid" (viewer column). */
    youPaid: string
    /** Card label for partner paid — `{name}` is replaced with the partner displayName. */
    partnerPaid: string
    /** Sub-label under each per-side card: "share" = the slice this side carried. */
    share: string
    /** Hint under the per-side block clarifying scope (settled rows only). */
    perSideHint: string
    /** Sheet title for the "end this trip" modal. */
    endTitle: string
    /** Body copy under the end-trip title, explaining what end means. */
    endBody: string
    /** Date-input label inside the end-trip sheet. */
    endDateLabel: string
    /** Save button on the end-trip sheet. */
    endConfirm: string
    /** Validation error when end date < start date.
     *  `{date}` is replaced with the trip's start date. */
    endDateBeforeStart: string
    /** Server/network error fallback when endTrip() throws without a message. */
    endFailure: string
    /** Aria label for the pencil edit button in the trip detail sticky header. */
    editAriaLabel: string
    /** Red-tinted warning shown above the end-trip date picker — emphasises
     *  that ending writes a summary into the main ledger and cannot be undone. */
    endIrreversibleNote: string
    /** Tiny label above the trip total in the top fold-preview card. */
    totalLabel: string
    /** Pill on the top card showing this trip's settlement currency. `{code}` is the base code. */
    baseCurrencyTag: string
    /** Title attribute on the base currency pill. */
    baseCurrencyTagTitle: string
    /** Section header above the records list. `{n}` is the record count. */
    recordsCountLabel: string
  }

  incomeSheet: {
    title: string
    titleEdit: string
    amountLabel: string
    recipientPrompt: string
    categoryLabel: string
    policyLink: string
    selectPolicy: string
    maturityHint: string
    claimHint: string
    noPolicy: string
    insuranceBadge: string
    noteLabel: string
    notePlaceholder: string
    deleteIncome: string
    deleteConfirmTitle: string
    errors: {
      amountRequired: string
      /** {max} = formatted MAX_AMOUNT ceiling. */
      amountTooLarge: string
      saveFailed: string
      missingPendingId: string
    }
  }

  settlement: {
    debtorTitle: string
    /** Template with `{name}` placeholder. */
    creditorTitle: string
    primaryRepay: string
    primaryReceive: string
    amountAriaLabel: string
    /** SettlementSheet (edit-existing) header title. */
    editTitle: string
    /** Label above the amount block in SettlementSheet. */
    amountLabel: string
    /** Label above the date picker in SettlementSheet. */
    dateLabel: string
    /** Inline delete CTA at the bottom of SettlementSheet. */
    deleteOne: string
    /** Confirm-modal title shown when the user taps `deleteOne`. */
    deleteConfirmTitle: string
    errors: {
      exceedsDebt: string
      /** Inline validation when the amount input is empty or zero. */
      amountRequired: string
      /** Inline validation when "對方付" is selected but no partner exists. */
      noPartner: string
    }
  }

  /** Generic single-input sheet (e.g. rename帳本 / 顯示名稱). */
  editTextSheet: {
    /** Inline error when the user tries to save an empty value. */
    errorEmpty: string
    /** Fallback error message when the onSubmit callback rejects without one. */
    saveFailed: string
  }

  /** Bottom-sheet asset picker — opens from AddSheet to link a record to
   *  an existing 愛物 (or to clear the link). */
  assetPickerSheet: {
    title: string
    /** Tab/aria label — same wording as `title` so SR users hear the
     *  picker's purpose when focus enters the tablist. */
    tablistAriaLabel: string
    /** "No link" sentinel option always shown at the top of the picker. */
    noneTitle: string
    /** Subtitle under `noneTitle` explaining what "no link" means. */
    noneSubtitle: string
    /** Placeholder while assets are being fetched. */
    loading: string
    /** Fallback error string passed to `describeError` when the fetch throws. */
    loadFailed: string
    /** Empty-state copy when the 愛物 tab has no assets. */
    emptyAibutsu: string
    /** Empty-state copy when the 守護 tab has no insurance assets. */
    emptyGuardian: string
    /** Suffix after a linked asset's name in AssetLinkField when that asset
     *  has been soft-deleted. Carries its own brackets / spacing per locale. */
    deletedSuffix: string
  }

  records: {
    title: string
    tabExpense: string
    tabIncome: string
    manageRecurringIncome: string
    manageRecurringExpense: string
    recurringShortcut: string
    /** aria-label of the Records header search button (#23). */
    searchOpen: string
    searchPlaceholder: string
    searchCancel: string
    /** aria-label of the clear (x) button inside the search field. */
    searchClear: string
    offlineMoreNeedsNetwork: string
    monthPicker: {
      triggerLabel: string
      dialogLabel: string
      prevYear: string
      nextYear: string
    }
    stats: {
      title: string         // expense-tab title (kept for back-compat)
      titleAll: string      // 全部 tab
      titleIncome: string   // 收入 tab
      empty: string
      emptySub: string
      viewByCategory: string
      viewByAsset: string
      otherSpend: string
      prevMonth: string
      nextMonth: string
      collapse: string
      expand: string
      summaryExpense: string    // {amount}
      summaryIncome: string     // {amount}
      summaryNetIncome: string  // {amount} digits only; the symbol is a separate anchor
      summaryNetExpense: string // {amount} digits only; the symbol is a separate anchor
      summaryNetEven: string    // "持平"
      /** A11y label for a stats bar that's NOT currently the drill target. {label} = bar's label. */
      drillFilterLabel: string  // {label}
      /** A11y label for a stats bar that IS the active drill (tap to clear). {label} = bar's label. */
      drillClearLabel: string   // {label}
      drillChipPrefix: string   // small prefix shown before the label inside the chip
      drillChipClear: string    // a11y label for the chip's X button
      drillAssetUnknown: string // fallback when an asset has no resolvable name
      /** Donut chart center label when no slice is selected. */
      donutCenterTotal: string
      /** 收支-tab daily trend chart (#747): legend labels + chart a11y. */
      trendExpense: string
      trendIncome: string
      trendNet: string
      trendChartLabel: string
      /** Donut chart a11y label (#1169). `{count}` = number of non-zero slices. */
      pieChartLabel: string
    }
  }

  filterSheet: {
    reset: string
    title: string
    apply: string
    payerSection: string
    splitSection: string
    categorySection: string
    incomeCategorySection: string
    dateSection: string
    dateThisMonth: string
    dateLastMonth: string
    dateAll: string
    dateCustom: string
    dateCustomStart: string
    dateCustomEnd: string
    dateRangeAll: string
    dateRangeChipPrefix: string
    dateRangeClear: string
    assetSection: string
    assetNone: string
    /** v0.16.0 #223 — chip label inside each asset sub-section that toggles
     *  every asset in the group on/off. Same label across all groups (車輛 /
     *  房子 / 生命 / 物品 / 守護). */
    assetGroupSelectAll: string
    /** v0.16.0 #223 — sub-section labels for the 愛物 filter, grouped by
     *  asset type. Mirrors the section labels on /assets so the visual
     *  identity is consistent across the filter sheet and the asset list. */
    assetGroup: {
      car: string
      house: string
      living: string
      item: string
      coverage: string
    }
    amountSection: string
    amountMinPlaceholder: string
    amountMaxPlaceholder: string
    amountMinLabel: string
    amountMaxLabel: string
    statusSection: string
    statusPending: string
    statusSettled: string
    shareLink: string
    shareCopied: string
    shareFailed: string
  }

  settings: {
    title: string
    subtitle: string
    sectionGroup: string
    groupName: string
    sectionMember: string
    youSuffix: string
    sectionPersonal: string
    addToHomeScreen: string
    displayName: string
    /** #1328 — avatar-visibility toggle row, 個人 section. */
    avatarVisibility: {
      title: string
      description: string
    }
    soloLockHint: string
    /** Accessible label for the default split-type radiogroup (assistive only). */
    defaultSplitLabel: string
    inviteCta: string
    /** #1546 — make the open invite link unusable (solo member section). */
    revokeInvite: {
      cta: string
      confirmTitle: string
      confirmBody: string
      confirmLabel: string
      done: string
      /** An accept won the race: nothing was revoked. */
      partnerJoined: string
      /** The link had already died (expired, superseded) or never existed. */
      noneOpen: string
    }
    /** Settings 主頁頂部 row — 個人與帳本快捷入口 (#427). */
    quickAccessRow: string
    currency: string
    sectionApp: string
    offlineBrowsing: string
    appearance: string
    appearanceSystem: string
    appearanceLight: string
    appearanceDark: string
    offlineHintOff: string
    offlineHintOn: string
    offlineToggling: string
    offlineToggleError: string
    offlineUnsupported: string
    recurringIncome: string
    recurringExpense: string
    recurringSettings: string
    sectionData: string
    trust: string
    /** #1750 - settings row linking to the public shortcuts guide. */
    shortcutsGuide: string
    /** #1536 — 捷徑金鑰 settings page (/settings/shortcut-key). */
    shortcutKey: {
      navLabel: string
      title: string
      back: string
      pageHeading: string
      pageSubtitle: string
      empty: string
      generate: string
      failed: string
      current: {
        heading: string
        hintLabel: string
        createdLabel: string
        lastUsedLabel: string
        neverUsed: string
      }
      fresh: {
        heading: string
        body: string
        inputLabel: string
        copy: string
        copied: string
        copyFailed: string
      }
      shareWarning: {
        heading: string
        body: string
      }
      regenerate: {
        cta: string
        confirmTitle: string
        confirmBody: string
        confirmLabel: string
      }
      revoke: {
        cta: string
        confirmTitle: string
        confirmBody: string
        confirmLabel: string
      }
    }
    exportData: string
    pastTimes: string
    trips: string
    /** Secondary text under the 旅行 row — counts of active / past trips. */
    tripsRow: {
      active: string
      past: string
      both: string
    }
    guardianBeta: {
      title: string
      description: string
    }
    dangerZone: {
      sectionTitle: string
      leaveCta: string
      /** member_a only — invokes removePartner directly (no swap needed). */
      removeCta: string
      removeFlow: {
        title: string
        body: string
        bullets: string[]
        typePromptPrefix: string
        typePromptSuffix: string
        typePlaceholder: string
        confirmText: string
        removeButton: string
        removing: string
        cancel: string
      }
      swapBanner: {
        yourProposal: string
        partnerProposal: string
        expiresOn: string
        cancelCta: string
        rejectCta: string
        acceptCta: string
        processing: string
        errorPrefix: string
      }
      flow: {
        step: string
        back: string
        next: string
        close: string
        roleA: string
        roleB: string
        card1: {
          titleA: string
          titleB: string
          bodyA: string
          bodyB: string
        }
        card2: {
          title: string
          body: string
        }
        card3: {
          title: string
          intro: string
          bullets: string[]
          /** #1611 / #1460 export-first hint. Name what the export holds —
           *  expenses, income, settlements — never messages or "everything". */
          exportHint: string
          exportCta: string
        }
        card4: {
          title: string
          body: string
          yesB: string
          yesASwap: string
          no: string
        }
        finalConfirm: {
          title: string
          balanceOk: string
          balanceNotZero: string
          settleCta: string
          typePromptPrefix: string
          typePromptSuffix: string
          typePlaceholder: string
          confirmText: string
          leaveButton: string
          leaving: string
        }
        swapProposed: {
          title: string
          body: string
          ok: string
        }
      }
      errors: {
        swapAlreadyPending: string
        noPendingSwap: string
        swapExpired: string
        cannotConfirmOwnProposal: string
        notAMember: string
        onlyMemberBCanLeave: string
        onlyMemberACanRemove: string
        balanceNotZero: string
        soloGroup: string
        activeTrip: string
        activeOuting: string
        fallback: string
      }
    }
    /** #607 — Settings nav entry + /settings/import wizard copy. */
    import: {
      navLabel: string
      navSecondary: string
      pageTitle: string
      pageSubtitle: string
      back: string
      stepLabel: string
      historyLink: string
      step1: {
        rollbackNote: string
        title: string
        subtitle: string
        sourceLabel: string
        sources: {
          honeydue: string
          spendee: string
          cwmoney: string
          andromoney: string
          manebo: string
          splitwise: string
          generic: string
        }
        uploadPrompt: string
        uploadButton: string
        parsing: string
        fileSelected: string
        summary: string
        sourceDetected: string
        invalidNote: string
        retryCta: string
        parseError: string
      }
      step2: {
        title: string
        subtitle: string
        sourceColumn: string
        targetColumn: string
        rowCount: { one: string; other: string }
        keepOriginal: string
      }
      step3: {
        title: string
        subtitle: string
        payerLabel: string
        payerHint: string
        /** Replaces the payer grid when the viewer is solo (#1122) — a solo
         *  ledger has exactly one payer, so the grid had nothing to choose. */
        payerSoloHint: string
        splitLabel: string
        splitOptions: {
          all_mine: string
          all_theirs: string
          half: string
        }
        soloHint: string
      }
      step4: {
        writeNotice: string
        rollbackNote: string
        soloNote: string
        title: string
        subtitle: string
        tableHeader: {
          date: string
          description: string
          category: string
          amount: string
          type: string
        }
        typeExpense: string
        typeIncome: string
        moreRows: { one: string; other: string }
        confirmCta: { one: string; other: string }
        confirming: string
        summary: { one: string; other: string }
        summaryInvalid: { one: string; other: string }
      }
      result: {
        successHeading: string
        successBody: { one: string; other: string }
        rollbackHint: string
        rollbackCta: string
        returnHint: string
        rollbacking: string
        doneCta: string
      }
      rollbackSummary: {
        title: string
        fileName: string
        importedAt: string
        importedCount: { one: string; other: string }
        dateRange: string
        dateSingle: string
        deadline: string
        impact: { one: string; other: string }
        done: string
      }
      history: {
        title: string
        empty: string
        rolledBack: string
        completed: string
        rollbackableTag: string
        expiredTag: string
      }
      errors: {
        parseFailed: string
        submitFailed: string
        rollbackFailed: string
        noValidRows: string
        /** `{columns}` = required column names the file lacks, joined with ', ' */
        missingColumns: string
      }
    }
  }

  postLeave: {
    /** Stayer's "your partner left" card. `{partner}` substituted with the leaver's display name. */
    partnerLeftHeading: string
    partnerLeftBody: string
    /** Leaver's "welcome back to solo" card. */
    welcomeSoloHeading: string
    welcomeSoloBody: string
    /**
     * Remover's variant of the same card (#1121). member_a removing member_b
     * closes the duo epoch and opens a solo one, which is indistinguishable
     * from "partner left" on the server — so the client flag set by
     * `RemovePartnerFlow` swaps the copy. Deliberately does NOT restate what
     * the remover just did (they typed a confirm string; they know); it uses
     * the `welcomeSolo*` register instead — a statement about the ledger.
     */
    removedPartnerHeading: string
    removedPartnerBody: string
    dismissAria: string
    /**
     * Name of the solo ledger a leaver gets (#1622). Neutral on purpose: it
     * used to be "{displayName} 的家計簿", which put a person's name into a
     * ledger name that outlived their account deletion. Never interpolate a
     * name here. The zh-TW value must equal the literal drizzle/0090 renames
     * legacy names to (tests/ledger-autoname.test.ts asserts it).
     */
    newLedgerName: string
  }

  /**
   * Dashboard card for Android *browser* users (#1553, #1901): the app is on
   * Google Play now. Never inside either native shell. `cta` repeats
   * `landing.playStoreCta` on purpose: different namespace, same string, so
   * the two buttons read as one offer. Copy pending Ray's approval.
   */
  androidBetaInvite: {
    heading: string
    body: string
    cta: string
  }

  /**
   * /android-beta (#1648 → #1901): no longer a join page. Closed testing is
   * over, so it thanks the testers and points at Google Play, kept as a page
   * (not a redirect) so links shared during the test still make sense. The
   * Play button reuses `landing.playStoreCta` / `playStoreCtaHint`.
   */
  androidBeta: {
    metaTitle: string
    title: string
    body: string
    useWebVersion: string
    /** One quiet line on the public outing page, Android browsers only. */
    outingLine: string
  }

  pastTimes: {
    title: string
    back: string
    intro: string
    /** Label for the open chapter; `{partner}` replaced with partner name, or
     *  the locale falls back to a solo phrasing if no partner is present. */
    currentChapter: string
    currentChapterSolo: string
    /** Label template for a closed chapter — `{start}` / `{end}` substituted. */
    chapterRange: string
    /** Label inside each row; `{partner}` substituted, or the solo string if no partner. */
    withPartner: string
    soloLabel: string
    enterCta: string
    /** Why a past chapter can be opened but not changed (#1190). Product
     *  stance, not a technical limit — see epoch-readonly-design.md. */
    readOnlyNote: string
    /** Banner copy across the top of dashboard / records when a past epoch is pinned. */
    bannerHeading: string
    bannerExitCta: string
    empty: string
    /** #1460 — export on the standalone list (a person with no ledger). Name
     *  what the file holds: expenses, income, settlements. */
    exportHint: string
    exportCta: string
    /** #1619 — rename yourself to 「已離開的夥伴」 in the closed chapters (and
     *  their outing lists) of ledgers you left. One-way. Name the scope only:
     *  never 「移除」「徹底」「所有地方」, never the viewer's own name. */
    hideName: {
      title: string
      hint: string
      cta: string
      confirmTitle: string
      /** Scope sentence + 「之後才結束的時光不會跟著改。」 + 「這個改動無法還原。」（#1775）. */
      confirmBody: string
      /** `{chapters}` / `{outings}` substituted. */
      confirmCount: string
      confirmLabel: string
      pending: string
      done: string
      failed: string
    }
  }

  csvExport: {
    preparing: string
    failed: string
    /** Filename stem; `-YYYYMMDD.csv` is appended at download time. */
    filenamePrefix: string
    /** Header row of the ledger export (#1460), in column order. */
    columns: {
      type: string
      date: string
      description: string
      amount: string
      currency: string
      originalAmount: string
      originalCurrency: string
      category: string
      /** Payer of an expense / settlement, recipient of an income. */
      person: string
      /** Settlement only: who received it. */
      settlementTo: string
      myShare: string
      theirShare: string
      status: string
      notes: string
      chapter: string
    }
    /** 類型 cell. */
    types: {
      expense: string
      income: string
      settlement: string
    }
    /** 章節 cell: `{start}` / `{end}` dates, `{who}` = pastTimes.withPartner
     *  or pastTimes.soloLabel. */
    chapter: string
    /** Stands in for `{end}` while the chapter is open. */
    chapterOngoing: string
  }

  assets: {
    title: string
    empty: {
      title: string
      body: string
    }
    section: {
      property: string
      living: string
      coverage: string
      items: string
    }
    /** v0.15.2 #178 — 愛物頁分成「愛物」/「守護」兩個 tab，保險併入守護。 */
    tabs: {
      aibutsu: string
      guardian: string
    }
    tabEmpty: {
      aibutsuHint: string
      guardianHint: string
    }
    /** #227 — shown when guardian beta is off but the user lands on the
     *  guardian tab (or insurance asset detail) via a stale URL/bookmark.
     *  In-place gate that points to Settings → Guardian (Beta) toggle. */
    guardianGated: {
      title: string
      body: string
      cta: string
    }
    addCar: string
    addSecondCar: string
    addHouse: string
    addChild: string
    addPet: string
    addPlant: string
    addItem: string
    /** #545 §5 — aria-label for the “全部 / all types” chip in the icon-only filter strip. */
    typeFilterAll: string
    /** v0.15.0 #127 — strings used only by InsuranceListItem in the coverage section. */
    insuranceList: {
      /** Template with `{name}` placeholder. */
      insuredPrefix: string
      /** Template with `{amount}` placeholder. Annual-premium pill; `{amount}` is the caller-formatted amount with the policy's currency symbol (#1600). */
      annualPremium: string
      // ── savings ─────────────────────────────────────────────────────────
      /** Template with `{amount}` placeholder. Years-paid × annual premium. */
      savingsCumulative: string
      /** Shown when today > expiry for savings policies. */
      savingsMaturedBadge: string
      /** #260 — default fallback badge so every card has a visible state. */
      activeBadge: string
      // ── multi-year protection ───────────────────────────────────────────
      /** Template with `{amount}` placeholder. */
      sumInsuredShort: string
      /** Template with `{n}` placeholder — remaining years. */
      yearsLeft: string
      /** Shown when policy is expired (any kind). */
      expired: string
      // ── single-year protection ──────────────────────────────────────────
      /** Fallback subtitle for single-year policies with no premium set. */
      singleYearLabel: string
      /** Template with `{n}` — amber/warning badge (≤60d, >reminderDaysBefore). */
      daysLeftWarning: string
      /** Template with `{n}` and `{date}` (ISO, e.g. `2026-11-02`) — red/urgent
       *  badge (≤reminderDaysBefore). #1324 — carries the date so it isn't
       *  colour-only against `daysLeftWarning`. */
      daysLeftUrgent: string
      /** Red badge shown when single-year policy is expired. */
      expiredBadge: string
      // ── multi-period (savings + multi-year protection) ──────────────────
      /** Template with `{n}` — amber/warning badge for upcoming premium. */
      nextPaymentBadge: string
      /** Button label — opens the renewal sheet. */
      renewAction: string
      /** Button label — opens the lapse confirmation. */
      lapseAction: string
      // ── renew sheet ─────────────────────────────────────────────────────
      renewTitle: string
      renewDescription: string
      renewPolicyNoLabel: string
      renewPolicyNoPlaceholder: string
      renewConfirm: string
      /** #1324 — generic fallback shown when renewInsurance fails without a
       *  recognised action code (network / unexpected). */
      renewError: string
      // ── lapse confirm ───────────────────────────────────────────────────
      lapseTitle: string
      lapseDescription: string
      lapseConfirm: string
      /** #1324 — generic fallback shown when lapseInsurance fails without a
       *  recognised action code (network / unexpected). */
      lapseError: string
      insuredShort: string
      policyHolderFormer: string
      annualLabel: string
      timelineStarts: string
      timelineEnds: string
      timelinePaid: string
      /** #1173 — Template with `{paid}` and `{term}`. */
      timelinePaidYears: string
      timelineSumInsured: string
      timelineInvested: string
      timelineTarget: string
      summaryAnnualPremium: string
      /** #1173 — Template with `{count}` (rendered emphasised, so keep it a standalone token). */
      summaryPolicyCount: { one: string; other: string }
      summaryNextRenewal: string
      /** #1173 — Template with `{days}`. */
      summaryDaysUntil: { one: string; other: string }
    }
  }

  recurringIncome: {
    title: string
    back: string
    empty: {
      hint: string
      cta: string
    }
    rule: {
      pausedHint: string
      intervalEveryMonth: string
      intervalEveryQuarter: string
      intervalEveryHalfYear: string
      intervalEveryYear: string
      /** Template with `{n}` for non-standard intervals. */
      intervalEveryNMonths: { one: string; other: string }
      /** Template with `{day}` placeholder. */
      dayLabel: string
      /** #1187 — list row next-run date. Template with `{date}`. */
      nextDate: string
    }
    pending: {
      sectionLabel: string
      primaryAction: string
      editAction: string
      skipAction: string
      /** Template with `{date}` and `{description}` placeholders. */
      skipConfirm: string
      /** Template with `{n}` placeholder. */
      expandAll: string
      collapse: string
    }
    sheet: {
      titleNew: string
      titleEdit: string
      amountLabel: string
      recipientPrompt: string
      categoryLabel: string
      intervalLabel: string
      dayOfMonthLabel: string
      dayOfMonthFallbackHint: string
      /** Template with `{day}` placeholder for DayPicker aria-label. */
      dayAriaLabel: string
      dayFallbackTitle: string
      sourceLabel: string
      sourcePlaceholder: string
      startsOnLabel: string
      endsOnLabel: string
      assetLabel: string
      assetNone: string
      pauseAction: string
      resumeAction: string
      deleteRuleAction: string
      deleteConfirmTitle: string
      deleteConfirmDescription: string
      /** #1187 — edit-mode note: pending cards already generated keep their snapshot. */
      editEffectHint: string
      /** #1588 — duo edit of a rule / pending card whose 收入歸屬 left the ledger; nothing is preselected. */
      recipientFormerHint: string
      /** #1588 — solo: same case, saving records it under the viewer. */
      recipientFormerSoloHint: string
      deleteConfirmDescriptionCount: string
      deleteConfirmDescriptionNone: string
      nextDatesPreview: string
      nextDatesSeparator: string
      savedToast: string
      savedToastNext: string
    }
    errors: {
      amountRequired: string
      saveFailed: string
      operationFailed: string
      deleteFailed: string
    }
    raceMessage: string
  }

  trust: {
    title: string
    back: string
    pageHeading: string
    pageSubtitle: string
    encryption: {
      heading: string
      body: string
    }
    portability: {
      heading: string
      body: string
    }
    backup: {
      heading: string
      body: string
    }
    onboarding: {
      line1: string
      line2: string
      line3: string
    }
    bilateral: {
      inviter: {
        heading: string
        subtitle: string
        cta: string
      }
      invitee: {
        /** Template with `{name}` placeholder for inviter's display name. */
        heading: string
        subtitle: string
        cta: string
        confirming: string
      }
    }
  }

  /** `/onboarding` philosophy cards (#1163) — the five full-screen cards shown
   *  after sign-in, before a ledger exists. Not the same thing as
   *  `trust.onboarding`, which is the three-line trust summary. */
  onboarding: {
    /** Screen-reader-only page heading above the cards (#1165). */
    heading: string
    skip: string
    next: string
    /** CTA on the last card. */
    start: string
    /** Screen-reader announcement when the card changes (#1165).
     *  `{current}` / `{total}` are replaced. */
    progress: string
    /** Decorative payday mark inside card 03's motif. */
    paydayMark: string
    /** Exactly five cards, in order. In `quote`, each string is one line;
     *  wrap a phrase in `*asterisks*` to set it in italic accent. */
    cards: [OnboardingCardCopy, OnboardingCardCopy, OnboardingCardCopy, OnboardingCardCopy, OnboardingCardCopy]
  }

  /** Setup flow's invite step (#1017) — face-to-face QR path alongside the
   *  existing link-share path. */
  setup: {
    /** Step 1 — naming the ledger (#1166). */
    name: {
      heading: string
      subtitle: string
      /** Tap-to-fill examples. Localised, not translated — each locale picks
       *  names that feel natural there. */
      suggestions: readonly string[]
      next: string
      required: string
      failed: string
      /** Shown only to someone who came from /features/outing (#1726). */
      outingReason: string
    }
    invite: {
      heading: string
      /** Template with `{name}` placeholder for the group name. */
      subtitle: string
      qrHint: string
      qrReveal: string
      qrHide: string
      qrAlt: string
      linkHint: string
      copy: string
      share: string
      skip: string
      /** #1726 — the skip button and the line under it, for someone who came to split a trip. */
      skipToOuting: string
      outingHint: string
      copied: string
      shareFailed: string
      creating: string
    }
  }

  /** Ko-fi floating-chat widget (#893) — button label shown on the bottom-right
   *  floating button. The widget mounts on the landing page; Settings renders
   *  the same label as a plain link row (#1516). */
  support: {
    buttonText: string
    /** Accessible title for the Ko-fi floating widget iframe (frame-title, #919). */
    frameTitle: string
  }

  /** Settings row that shares the Google Play link with a partner or friend
   *  on Android (#1648 → #1901). Browser only: hidden in both native shells
   *  (iOS: Apple 2.3.10; Android: no download link inside the app). `hint`
   *  and `shareTitle` reviewed by Aria (#1905). */
  androidTesterInvite: {
    title: string
    hint: string
    shareTitle: string
    shareText: string
    copied: string
  }

  /** Feedback and rating rows for native shells (#1956). */
  appFeedback: {
    feedbackTitle: string
    rateAppStore: string
    ratePlay: string
    copy: string
    noMailHint: string
  }

  /** /settings/currency page — base currency only since v0.17.4 (#410).
   *  Trip-scoped 心理匯率 lives inside each trip's TripSheet. */
  currencyPage: {
    title: string
    back: string
    pageHeading: string
    pageSubtitle: string
    base: {
      sectionTitle: string
      sectionHint: string
      locked: {
        heading: string
        body: string
        bodyNext: string
      }
    }
    /** Hint card pointing users at trip-scoped currency settings. */
    tripsHint: {
      heading: string
      body: string
      linkLabel: string
    }
    errors: {
      baseChangeFailed: string
    }
  }

  assetSheet: {
    titleNew: string
    titleEdit: string
    typeFallback: string
    saveChanges: string
    deleteConfirm: {
      confirmLabel: string
      /** Shared truth line — the ledger keeps past expenses either way (#1325). */
      description: string
      /** For car / house / insurance / generic item. `{name}` interpolated. */
      unnamed: string
      item: { title: string }
      /** For child / pet / plant. `{name}` interpolated. */
      lifeEntity: { title: string }
    }
    menu: {
      /** aria-label for the header "⋯" trigger that reveals delete (#1325). */
      ariaLabel: string
    }
    type: {
      label: string
      car: string
      child: string
      pet: string
      plant: string
      house: string
      insurance: string
      item: string
      more: string
    }
    name: {
      label: string
      placeholderCar: string
      placeholderChild: string
      placeholderPet: string
      placeholderPlant: string
      placeholderHouse: string
      placeholderInsurance: string
    }
    notes: {
      label: string
      placeholder: string
    }
    car: {
      color: string
      colorNoneAriaLabel: string
      colorNames: Record<'white' | 'black' | 'silver' | 'dark_gray' | 'dark_red' | 'dark_blue' | 'brown' | 'champagne', string>
      plate: string
      /** #1326 — create-only label; edit mode keeps `plate` (blank = keep existing encrypted value, see #837). */
      plateRequired: string
      platePlaceholder: string
      year: string
      yearPlaceholder: string
      brand: string
      brandPlaceholder: string
      model: string
      modelPlaceholder: string
      purchasedAt: string
      pickDate: string
      purchasePrice: string
      initialOdometer: string
      initialOdometerPlaceholder: string
      fuelType: string
      fuelTypeDiesel: string
      primaryUser: string
      /** #1589 — shown under 主要使用人 when the stored primary user left the ledger; nothing is preselected. */
      primaryUserFormerHint: string
    }
    child: {
      nickname: string
      nicknamePlaceholder: string
      /** #826 — full real name input. Trinary semantics like nationalId. */
      fullName: string
      fullNamePlaceholder: string
      gender: string
      genderMale: string
      genderFemale: string
      birthday: string
      sectionId: string
      nationalId: string
      nationalIdPlaceholder: string
      nhiNo: string
      nhiNoPlaceholder: string
      encryptedHint: string
      pendingClearHint: string
      clear: string
      cancelClear: string
      bloodType: string
      hospital: string
      hospitalPlaceholder: string
      sectionBody: string
      height: string
      heightPlaceholder: string
      weight: string
      weightPlaceholder: string
    }
    pet: {
      species: string
      speciesCat: string
      speciesDog: string
      speciesRabbit: string
      speciesBird: string
      speciesFish: string
      speciesOther: string
      breed: string
      breedPlaceholder: string
      sex: string
      sexMale: string
      sexFemale: string
      sexUnknown: string
      birthDate: string
      adoptedDate: string
      purchaseCost: string
      purchaseCostPlaceholder: string
      weight: string
      weightPlaceholder: string
      sectionHealth: string
      chipNo: string
      chipNoPlaceholder: string
      vet: string
      vetPlaceholder: string
    }
    plant: {
      species: string
      speciesPlaceholder: string
      location: string
      locationPlaceholder: string
      sproutedAt: string
      cost: string
      costPlaceholder: string
      sectionCare: string
      waterEvery: string
      waterEverySuffix: string
    }
    house: {
      address: string
      addressPlaceholder: string
      purchasedAt: string
      pickDate: string
      purchasePrice: string
      purchasePricePlaceholder: string
    }
    insurance: {
      kind: string
      kindMedical: string
      kindLife: string
      kindAccident: string
      kindCancer: string
      kindIllness: string
      kindCar: string
      kindSavings: string
      insured: string
      insuredPlaceholder: string
      insuredFreeform: string
      policyHolder: string
      /** #1579 — shown under 要保人 when the stored holder left the ledger; nothing is preselected. */
      policyHolderFormerHint: string
      /** #1579 — same, for a 被保人 who was a member and left. */
      insuredFormerHint: string
      insurer: string
      insurerPlaceholder: string
      policyNo: string
      policyNoPlaceholder: string
      sectionPremium: string
      annualPremium: string
      annualPremiumPlaceholder: string
      /** #1600 — label of the policy currency picker. */
      currency: string
      sumInsured: string
      sumInsuredPlaceholder: string
      expectedMaturityAmount: string
      expectedMaturityAmountPlaceholder: string
      /** #166 — investment-linked savings policies only. */
      accountValue: string
      accountValuePlaceholder: string
      payCycle: string
      payCycleAnnual: string
      payCycleSemi: string
      payCycleQuarterly: string
      payCycleMonthly: string
      sectionContract: string
      startsAt: string
      endsAt: string
      termYears: string
      termYearsPlaceholder: string
      termYearsSuffix: string
      sectionLinkedVehicle: string
      linkedVehicle: string
      noLink: string
    }
  }

  /** v0.16.0 #222 — 愛物模板系統 v1：只有「物品 (general)」一個模板，純文字紀錄，不接 FuelLog / 守護 等任何自動化。 */
  assetTemplate: {
    namePlaceholder: string
    detailSection: string
  }

  assetDetail: {
    backAriaLabel: string
    editAriaLabel: string
    switcherAriaLabel: string
    siblingRailAriaLabel: string
    switcher: {
      emptyGroup: string
      currentLabel: string
      /** #1173 — label of the car group in the car detail switcher. */
      carGroup: string
    }
    notesSection: string
    recentExpenses: string
    /** Template with `{count}` placeholder. */
    timelineEntries: { one: string; other: string }
    addOtherExpense: string
    refuel: string
    relatedInsurance: string
    linkedVehicleSection: string
    emptyCarLine1: string
    emptyCarLine2: string
    emptyDefaultLine1: string
    emptyDefaultLine2: string
    typeLabels: {
      car: string
      house: string
      child: string
      pet: string
      plant: string
      insurance: string
      item: string
    }
    age: {
      label: string
      yearsSuffix: string
      monthsSuffix: string
    }
    money: {
      thisMonth: string
      /** #1338 — was `cumulative` (「累計」). `getAssetSummary` scopes BOTH
       *  aggregates to the current chapter, so this was never an all-time
       *  figure; it is the chapter total, and now says so. Matches
       *  `assetListItem.thisChapter` on the list card. */
      thisChapter: string
    }
    hint: {
      title: string
      cta: string
      itemsPet: string
      itemsChild: string
      itemsPlant: string
      itemsHouse: string
      itemsCar: string
      itemsItem: string
    }
    /** Shared labels used by the `RevealableRow` shared component (#826).
     *  Card-detail PII rows (plate, address, child full name, national ID, NHI)
     *  all render through the same component and pull their toggle copy from
     *  here so labels stay consistent across asset types. */
    reveal: {
      show: string
      hide: string
      loading: string
      error: string
    }
    car: {
      avgEcon: string
      avgEconNoLog: string
      avgEconNeedMore: string
      /** #1097 — 窗外有紀錄、窗內 0 筆：不是紀錄不夠，是這半年沒開。 */
      avgEconStale: string
      avgEconRecent: string
      /** #826 — label for the encrypted plate row. */
      plate: string
      /** #826 — section header above the masked plate reveal row. */
      plateSection: string
    }
    /** #1173 — NewFuelLog sheet (car detail → 加油). */
    fuelLog: {
      titleNew: string
      titleEdit: string
      closeAriaLabel: string
      econLabel: string
      firstRefuelHint: string
      autoCalcHint: string
      liters: string
      litersUnit: string
      odometer: string
      /** Template with `{km}`. */
      lastOdometer: string
      cost: string
      date: string
      pickDate: string
      splitLabel: string
      submit: string
      deleteTitle: string
      deleteDescription: string
    }
    child: {
      sectionId: string
      sectionBody: string
      bornDate: string
      nationalId: string
      nhiNo: string
      bornHospital: string
      bloodType: string
      /** Template with `{type}` placeholder, e.g. "A 型". */
      bloodTypeValue: string
      height: string
      weight: string
      /** #826 — label for the encrypted full-name row (display name lives in
       *  `Assets.name`; the real full name is revealed here on tap). */
      fullName: string
      revealShow: string
      revealHide: string
      revealLoading: string
      revealError: string
      genderMale: string
      genderFemale: string
    }
    pet: {
      sectionAtHome: string
      sectionHealth: string
      birthDate: string
      adoptedDate: string
      purchaseCost: string
      weight: string
      chipNo: string
      vet: string
      sexMale: string
      sexFemale: string
      sexUnknown: string
    }
    plant: {
      sectionRecord: string
      sproutedAt: string
      cost: string
      location: string
      waterEvery: string
      /** Template with `{n}` placeholder. */
      waterEveryValue: { one: string; other: string }
      companionDays: string
      daysSuffix: string
      sproutedSuffix: string
      /** Template with `{n}` placeholder. */
      waterEveryFooter: { one: string; other: string }
    }
    house: {
      sectionInfo: string
      address: string
      purchasedAt: string
      purchasePrice: string
      livingDays: string
      daysSuffix: string
      livingSuffix: string
    }
    insurance: {
      sectionContract: string
      sectionMaturity: string
      kind: string
      insured: string
      insurer: string
      policyNo: string
      payCycle: string
      expectedMaturity: string
      /** #166 — current account value for investment-linked savings policies. */
      accountValue: string
      startsAt: string
      endsAt: string
      /** Template with `{n}` placeholder. */
      termYearsParen: string
      /** Template with `{n}` placeholder. */
      termYearsLine: string
      expired: string
      coverageRemaining: string
      yearSuffix: string
      daysSuffix: string
      annualPremiumLabel: string
      /** Template with `{amount}` placeholder. */
      annualPremiumPrefix: string
      contractProgress: string
      /** Template with `{years}` placeholder. */
      yearsLeft: string
      matured: string
      /** Template with `{n}` and `{sum}` placeholders. */
      termAndSumLine: string
      kindLabels: {
        medical: string
        life: string
        accident: string
        cancer: string
        illness: string
        car: string
        savings: string
      }
      payCycleLabels: {
        annual: string
        semi: string
        quarterly: string
        monthly: string
      }
    }
    savings: {
      sectionPremium: string
      sectionReturn: string
      addReturn: string
      paymentEmpty: string
      returnEmptyBefore: string
      returnEmptyAwaiting: string
      /** Template with `{date}`. */
      heroNotStartedWithDate: string
      heroNotStarted: string
      /** Template with `{pct}` and `{years}`. */
      heroPartialWithYears: string
      /** Template with `{pct}`. */
      heroPartial: string
      /** Template with `{total}`. */
      heroMatured: string
      heroAwaitingMaturity: string
      /** Template with `{date}`. */
      heroNotYetActive: string
      heroLabelIn: string
      heroLabelOut: string
      heroPaymentLabel: string
      heroReturnLabel: string
      heroExpectedTag: string
      /** Template with `{received}`. */
      heroNoExpectedBar: string
      heroNoExpectedCta: string
      /** v0.15.0 #132 — Prefix for the per-bucket breakdown line under the
       *  「出」 progress bar, shown when at least two of
       *  maturity/dividend/survival_annuity have non-zero totals.
       *  The component appends bucket labels + NT$ amounts itself. */
      heroBreakdownPrefix: string
      /** #1600 — shown when the policy currency differs from the ledger's; `{policy}` / `{base}` are upper-case codes. */
      crossCurrencyNote: string
      /** Template with `{date}`. */
      maturingSoonTitle: string
      maturingSoonSubtitle: string
      maturingSoonCta: string
      /** Template with `{date}`. */
      maturedAwaitingTitle: string
      maturedAwaitingStatus: string
      maturedAwaitingCta: string
      /** Template with `{total}` and `{count}`. */
      maturedAwaitingPremiumNote: { one: string; other: string }
      /** #166 — informational hero row for investment-linked policies. */
      accountValueLabel: string
      accountValueEditCta: string
      /** #166 — RecurringIncome integration from SavingsView. */
      recurringSectionTitle: string
      recurringEmptyHint: string
      recurringAddCta: string
      /** Template with `{day}` and `{interval}`. */
      recurringRuleSummary: string
      recurringRuleNextDate: string
      recurringRulePaused: string
      recurringManageCta: string
    }
  }

  recurringExpense: {
    title: string
    back: string
    empty: {
      hint: string
      cta: string
    }
    rule: {
      pausedHint: string
      pausedAssetDeletedHint: string
      intervalEveryMonth: string
      intervalEveryQuarter: string
      intervalEveryHalfYear: string
      intervalEveryYear: string
      intervalEveryNMonths: { one: string; other: string }
      dayLabel: string
      /** #1187 — list row next-run date. Template with `{date}`. */
      nextDate: string
    }
    pending: {
      sectionLabel: string
      primaryAction: string
      editAction: string
      skipAction: string
      skipConfirm: string
      expandAll: string
      collapse: string
      /** Template with `{payer}` and `{splitType}` placeholders. */
      payerLine: string
    }
    sheet: {
      titleNew: string
      titleEdit: string
      amountLabel: string
      payerPrompt: string
      splitTypeLabel: string
      categoryLabel: string
      intervalLabel: string
      dayOfMonthLabel: string
      dayOfMonthFallbackHint: string
      dayAriaLabel: string
      dayFallbackTitle: string
      descriptionLabel: string
      descriptionPlaceholder: string
      startsOnLabel: string
      endsOnLabel: string
      assetLabel: string
      assetNone: string
      pauseAction: string
      resumeAction: string
      deleteRuleAction: string
      deleteConfirmTitle: string
      deleteConfirmDescription: string
      /** #1187 — edit-mode note: pending cards already generated keep their snapshot. */
      editEffectHint: string
      /** #1588 — duo edit of a rule / pending card whose 付款人 left the ledger; nothing is preselected. */
      paidByFormerHint: string
      /** #1588 — solo: same case, saving records it under the viewer. */
      paidByFormerSoloHint: string
      deleteConfirmDescriptionCount: string
      deleteConfirmDescriptionNone: string
      nextDatesPreview: string
      nextDatesSeparator: string
      savedToast: string
      savedToastNext: string
    }
    errors: {
      amountRequired: string
      descriptionRequired: string
      saveFailed: string
      operationFailed: string
      deleteFailed: string
    }
    raceMessage: string
  }

  comingSoon: {
    /** Template with `{feature}` placeholder. */
    title: string
    subtitle: string
    backToHome: string
    features: {
      list: string
      fallback: string
    }
  }

  invite: {
    errorTitle: string
    backToHome: string
    /** Template with `{group}` placeholder, shown above invitee bilateral heading. */
    joiningGroupLabel: string
    /** Used when the inviter has no display name set. */
    fallbackInviter: string
    /** Shown on the accept screen when the accepter already has a solo ledger
     *  that will become a past chapter (#912). */
    soloLedgerNotice: string
    errors: {
      invalidOrExpired: string
      alreadyUsed: string
      revoked: string
      expired: string
      groupNotFound: string
      groupFull: string
      alreadyMember: string
      /** Template with `{partner}` — accepter is already in a duo group (#912). */
      alreadyInDuo: string
      /** The person who minted the invite is no longer in that ledger (#1031). */
      inviterNotMember: string
      /** The accepter has a trip in progress in their own ledger, whose
       *  chapter the join would end (#1290). */
      activeTrip: string
      unknown: string
    }
    /** `<head>` metadata for the invite landing page. Deliberately generic —
     *  no group name / inviter name / financial info (OG preview is crawled
     *  and cached by chat-app link previewers; see issue #1016).
     *
     *  **Keep in sync with `seo.signIn.invite`.** The same generic card has to
     *  exist on both routes: signed-in visitors land on /invite/[token], while
     *  link previewers follow that route's redirect and end up rendering
     *  /sign-in?from=invite instead. Metadata on the invite route alone never
     *  reaches them — that was this issue's original, mistaken premise. */
    meta: {
      title: string
      description: string
      ogDescription: string
    }
  }

  offlineBanner: {
    /** Offline browsing on: the page may be the cached snapshot. */
    text: string
    /** Offline browsing off: nothing is cached, only the page already on screen stays. */
    textNoCache: string
  }

  offlinePage: {
    title: string
    subtitle: string
    linkDashboard: string
    linkRecords: string
    linkAssets: string
    footer: string
    /** HTML <title> for /offline (also surfaces in PWA cache fallback). */
    metadataTitle: string
  }

  /** #1275 — root `app/not-found.tsx`, the branded 404 for any unmatched
   *  route (including inside the dashboard). A server component, so this
   *  goes through the normal `getTranslations()` path — unlike
   *  `globalErrorCopy`, which lives outside this file (see its own comment). */
  notFoundPage: {
    /** HTML <title>. */
    metadataTitle: string
    title: string
    body: string
    /** Primary link, back into the app. */
    linkLedger: string
    /** Secondary link, back to the marketing site. */
    linkHome: string
  }

  /** #1225 — the offline page bundled *inside* the native shell
   *  (`server.errorPath`). Distinct from `offlinePage` above: that one is a
   *  React route on the deployed site and can only render after the site has
   *  loaded at least once. This one is the cold-start case — no network, no
   *  Next.js, no React, no i18n runtime. `scripts/build-native-offline-page.ts`
   *  bakes all four locales into one static HTML file at `cap copy` time and an
   *  inline script picks one from `navigator.language`.
   *
   *  Keep it short: every string here ships inside the app binary and can only
   *  change by re-submitting to the stores.
   *
   *  #1674: the same keys also render the web's `public/offline-basic.html`
   *  (`prebuild`, served by the basic worker `/sw-basic.js`). On the web a copy
   *  change ships with the next deploy — the page hash is baked into the worker
   *  bytes, so browsers pick up the new page on their next update check. */
  nativeOfflinePage: {
    /** HTML <title>; never visible in the shell, but is what a screen reader
     *  and the Android task switcher read. */
    documentTitle: string
    title: string
    body: string
    /** Label on the link back to the app. */
    retry: string
    /** Shown while the page probes for the network and returns by itself (#1672). */
    status: string
    /** Shown once automatic returns stopped; only the manual button is left. */
    stalled: string
    /** Android shell: behind a build flag that stays off until case 9 of
     *  #1672 passes (the iOS shell has no service worker). Web (#1674): shown
     *  when the browser supports service workers and offline browsing is not
     *  on. */
    offlineBrowsingHint: string
  }

  termsPage: {
    heading: string
    /** Localized "Last updated: <date>" line. */
    lastUpdated: string
    intro: string
    /** Bullet list following the intro. */
    bullets: readonly string[]
    outro: string
    contactLinkLabel: string
    /** Sentence-final punctuation. Locale-dependent: `。` for zh/ja, `.` for en. */
    periodMark: string
    backHome: string
    privacyLink: string
  }

  privacyPage: {
    heading: string
    /** Localized "Last updated: <date>" line. */
    lastUpdated: string
    intro: string
    sectionCollectTitle: string
    sectionCollectItems: readonly string[]
    sectionPurposeTitle: string
    sectionPurposeItems: readonly string[]
    sectionStorageTitle: string
    sectionStorageBody: string
    sectionRetentionTitle: string
    sectionRetentionBody: string
    /** Account-deletion outcomes, split solo vs paired ledger (#1251). The two
     *  branches differ materially — `process_account_deletions()` (migration
     *  0058) cascades a solo group away but leaves a paired ledger with the
     *  remaining partner — so they are listed rather than folded into one
     *  paragraph. */
    sectionRetentionItems: readonly string[]
    sectionThirdPartyTitle: string
    sectionThirdPartyItems: readonly string[]
    sectionRightsTitle: string
    sectionRightsBody: string
    outro: string
    contactLinkLabel: string
    /** Text before the support email address in the "your rights" paragraph. */
    contactEmailPrefix: string
    /** Text after the support email address, including the sentence-final mark. */
    contactEmailSuffix: string
    /** Sentence-final punctuation. Locale-dependent: `。` for zh/ja, `.` for en. */
    periodMark: string
    backHome: string
    termsLink: string
  }

  monthlyReview: {
    /** /review index (#1364): every month that has a review, newest first. */
    index: {
      title: string
      emptyHeading: string
      emptyBody: string
    }
    /** Template with `{year}` `{month}`. */
    pageTitle: string
    backAriaLabel: string
    closeAriaLabel: string
    /** Banner heading template with `{month}` (1..12). */
    bannerHeading: string
    /** Banner heading when no message exists, with `{month}`. */
    bannerHeadingNoMessage: string
    /** Banner CTA template with `{month}`. */
    bannerCta: string
    /** Solo-mode banner heading variant with `{month}`. */
    bannerHeadingSolo: string
    /** Solo-mode banner heading no-message variant with `{month}`. */
    bannerHeadingSoloNoMessage: string
    /** Solo-mode CTA with `{month}`. */
    bannerCtaSolo: string
    /** Past-month read-only message section title. */
    pastMessagesTitle: string
    /** Author label fallback for past-month messages when display name absent. */
    pastMessageAuthorFallback: string
    /** Editor section heading. */
    editorTitle: string
    /** Solo-mode editor heading variant. */
    editorTitleSolo: string
    /** Editor textarea placeholder. */
    editorPlaceholder: string
    /** Counter template with `{n}` and `{max}`. */
    editorCounter: string
    /** Footer text shown when message is locked, with `{date}`. */
    lockedFooter: string
    /** Footer text shown while saving. */
    savingFooter: string
    /** Footer text shown after successful save. */
    savedFooter: string
    /** Footer error template, with `{message}`. */
    errorFooter: string
    /** Card 1 heading. */
    card1Title: string
    /** Card 1 body template with `{category}`, `{amount}`. */
    card1Body: string
    /** Card 1 solo body variant with `{category}`, `{amount}`. */
    card1BodySolo: string
    /** Card 2 heading. */
    card2Title: string
    /** Card 2 body template with `{name}`, `{description}`, `{amount}`. */
    card2Body: string
    /** #1618 — card 2 body when the payer is unknown in this chapter (no name). */
    card2BodyNoName: string
    /** Card 3 heading. */
    card3Title: string
    /** Card 3 expense total template with `{amount}`. */
    card3ExpenseTotal: string
    /** Card 3 income total template with `{amount}`. */
    card3IncomeTotal: string
    /** Card 4 heading. */
    card4Title: string
    /** Empty-card body lines (zero transactions). */
    emptyCardBody: string
    /** Empty-card CTA. */
    emptyCardCta: string
    /** Empty recurring events line. */
    emptyRecurring: string
    /** Empty asset breakdown line. */
    emptyAssetBreakdown: string
    /** Carousel page indicator template with `{current}` `{total}`. */
    carouselIndicator: string
    carouselAriaLabel: string
    /** Direction label for income events in card 3. */
    incomeLabel: string
    /** Direction label for expense events in card 3. */
    expenseLabel: string
    /** Snapshot-not-yet-computed message (rare race). */
    snapshotNotReady: string
    /** Errors. */
    errors: {
      messageRequired: string
      messageTooLong: string
      saveFailed: string
      locked: string
    }
  }

  quiz: {
    /** Invitation card heading when no session exists yet. */
    cardHeadingInvitation: string
    /** Card heading when partner has answered but viewer hasn't. */
    cardHeadingSelfPendingPartnerDone: string
    /** Card heading when neither has answered yet (session exists). */
    cardHeadingSelfPendingPartnerPending: string
    /** Card heading when viewer is waiting on partner; uses `{partnerName}`. */
    cardHeadingSelfDonePartnerPending: string
    /** Card heading after both reveal — uses {partnerName}. */
    cardHeadingRevealed: string
    /** CTA on the invitation / pending-self card variants. */
    cardCtaStart: string
    /** CTA on the revealed card variant. */
    cardCtaReveal: string
    /** Eyebrow above the question on the answer page. */
    answerEyebrow: string
    /** Progress indicator template with `{current}` `{total}`. */
    answerProgress: string
    /** Continue button on Q1/Q2 of the answer page. */
    answerCta: string
    /** Submit button on the final question. */
    answerCtaFinal: string
    /** Inline error when user tries to continue without selecting. */
    answerErrorChooseOne: string
    /** Back link / aria label on the answer page. */
    answerBack: string
    /** Page heading on the waiting (self-done, partner-pending) screen. */
    waitingHeading: string
    /** Body line on the waiting screen. */
    waitingBody: string
    /** Link back to review page from waiting / reveal. */
    waitingBackToReview: string
    /** Reveal page heading. */
    revealHeading: string
    /** Reveal time line — template with `{date}`. */
    revealedAtLine: string
    /** Caption shown when both members chose the same option. */
    revealSameAnswer: string
    /** Closing 60–80 char framing paragraph on the reveal screen. */
    revealFraming: string
    /** Header label for member A column. */
    revealHeaderA: string
    /** Header label for member B column. */
    revealHeaderB: string
    /** Heading above `soloFallback`. Separate from `revealHeading` because that
     *  one is second-person plural and the solo viewer is here alone. */
    soloHeading: string
    /** Fallback rendered when viewer is solo (member_b IS NULL). */
    soloFallback: string
    /** Generic error: session doesn't exist or doesn't belong to viewer. */
    errorNotFound: string
    /** Errors thrown by submitPartnerQuizAnswers, mapped by `describeQuizError`.
     *  `session_not_found` reuses `errorNotFound` above rather than duplicating it. */
    errors: {
      submitFailed: string
      alreadyAnswered: string
      alreadyRevealed: string
      wrongGroup: string
      solo: string
    }
    /** Question pool — 6 keys, each with prompt + 3 lettered choices. */
    questions: {
      impulse:           { prompt: string; choices: { a: string; b: string; c: string } }
      risk:              { prompt: string; choices: { a: string; b: string; c: string } }
      transparency:      { prompt: string; choices: { a: string; b: string; c: string } }
      big_purchase:      { prompt: string; choices: { a: string; b: string; c: string } }
      future:            { prompt: string; choices: { a: string; b: string; c: string } }
      recording_motive:  { prompt: string; choices: { a: string; b: string; c: string } }
    }
  }

  inAppBrowser: {
    /** Heading on the full-screen blocker. */
    title: string
    /** Body explaining why we block (Google login + offline don't work in WebViews). */
    description: string
    /** Section label above the URL block. */
    urlLabel: string
    /** Default state of the copy button. */
    copy: string
    /** State of the copy button after success. */
    copied: string
    /** iOS-only: button that tries `x-safari-https://` to jump to Safari. */
    openInSafari: string
    /** Generic hint shown below the copy/jump action. */
    instructionGeneric: string
    /** iOS-specific hint (Safari is the only supported browser for OAuth). */
    instructionIos: string
    /** Android-specific hint. */
    instructionAndroid: string
  }

  /** Platform-aware "Add to Home Screen" bottom sheet. Surfaced after the
   *  first /setup completion (if not already a PWA) and re-openable from
   *  /settings → 加到主畫面. */
  installGuide: {
    /** Sheet header — matches the settings row label. */
    title: string
    /** Header left button. */
    close: string
    /** Intro paragraph above the platform-specific steps. */
    intro: string
    /** iOS Safari (the only iOS browser that supports A2HS). Step 1 ends with
     *  the share-icon JSX; the icon is rendered by the component, not the
     *  string, so the text here intentionally has no trailing space. */
    iosSafari: {
      step1: string
      /** Contains `<strong>` — rendered via dangerouslySetInnerHTML. */
      step2Html: string
      /** Contains `<strong>` — rendered via dangerouslySetInnerHTML. */
      step3Html: string
    }
    /** iOS users in non-Safari browsers — we can't install from here, so we
     *  show a copy-link affordance and instructions to switch to Safari. */
    iosOther: {
      /** Contains `<strong>` — rendered via dangerouslySetInnerHTML. */
      bodyHtml: string
      copy: string
      copied: string
    }
    /** Android (Chrome / Edge / Samsung). */
    android: {
      step1: string
      /** Contains `<strong>` — rendered via dangerouslySetInnerHTML. */
      step2Html: string
      step3: string
    }
    /** Desktop (Chrome / Edge install button in the URL bar). */
    desktop: {
      step1: string
      step2: string
      step3: string
    }
    /** Unknown platform — generic instruction. Contains `<strong>`. */
    fallbackHtml: string
  }

  /** Shared shell + tool strings for the /migrate/<source> SEO landing pages.
   *  Per-source SEO copy (title / h1 / body) lives in seo.migrate.* below;
   *  this block is the upload / preview / CTA scaffolding reused across all
   *  three pages. Anonymous + client-side — no bytes leave the browser. */
  migrate: {
    /** Top-bar back link to the main Futari landing. */
    backToHome: string
    upload: {
      /** Drag-drop zone prompt (mobile shows just the button). */
      prompt: string
      /** File-picker button. */
      button: string
      /** Footnote under the picker — emphasizes privacy. */
      constraint: string
      /** Status shown while parsing. */
      parsing: string
      /** Generic parse failure message. */
      error: string
      /** Reset link after error or successful preview. */
      retry: string
    }
    preview: {
      /** Section heading above the stats. */
      title: string
      /** Label for the detected source row. Replace `{source}` with sources.*. */
      sourceLabel: string
      /** Label for detected encoding row. Replace `{encoding}` literally. */
      encodingLabel: string
      /** Total parsed rows. Replace `{count}`. */
      totalRowsLabel: { one: string; other: string }
      /** Estimated expense rows (negative-amount heuristic). Replace `{count}`. */
      expenseRowsLabel: { one: string; other: string }
      /** Date span. Replace `{first}` / `{last}` with raw date strings. */
      dateRangeLabel: string
      /** Heading for the top-categories list. */
      topCategoriesLabel: string
      /** Empty state — file parsed but has zero rows. */
      empty: string
    }
    cta: {
      /** Primary button → sign-in with `?from=<source>` query. */
      button: string
      /** Sub-copy under the CTA — what happens after sign-up. */
      hint: string
      /** Reassurance line shown below upload + CTA. */
      privacyNote: string
    }
    /** Standalone sign-up CTA between the differentiators and the migration
     *  walkthrough (#1011). /migrate/* is a search landing page — this is the
     *  only ungated `landing_cta_clicked` ask on it, and it says out loud that
     *  bringing the old records over is optional and lives in settings. */
    rollbackNote: string
    primaryCta: {
      localNote: string
      localNoteScreenshot: string
      title: string
      body: string
      /** Primary button → sign-in with `?from=<source>` query. */
      button: string
    }
    sources: {
      /** Fallback shown when header sniffer + page hint both fail. */
      unknown: string
    }
    /** Section kicker above the "Why Futari" differentiators block. */
    differentiatorsHeading: string
    /** Heading above the FAQ block on every /migrate/<source> page (#599). */
    faqHeading: string
    /** Heading template for the comparison table. Contains `{other}` —
     *  replaced with the source brand name per page. e.g. "Futari vs {other}". */
    comparisonHeading: string
    /** Every string in the comparison table: feature names, verdict labels and
     *  conditional cells (#1185, completed by #1538). Nothing is left as a literal
     *  in lib/migrate/sources.ts; see docs/superpowers/specs/migrate-pages-design.md.
     *  Values are plain text: the ✓ / △ / ✕ mark is owned by MigrateComparison (#1519). */
    comparisonText: Record<import('@/lib/migrate/sources').ComparisonTextKey, string>
    /** HowToStep `name` in the HowTo JSON-LD (not rendered). Contains `{n}`. */
    howToStepName: string
    /** Closing trust block — narrative + 4 items, mounted between
     *  steps and footer on every /migrate/<source> page (#578). */
    trust: {
      heading: string
      items: readonly [
        { title: string; body: string },
        { title: string; body: string },
        { title: string; body: string },
        { title: string; body: string },
      ]
    }
    /** Slim footer trust copy (mirrors landing footer). */
    footerTrust: string
    /** Cross-link block shown above the trust block on every /migrate/<source>
     *  page (#612). Each source page renders the *other two* as cards so users
     *  who landed on the wrong page can pivot without going back through search. */
    otherSources: {
      /** Section kicker above the two cards. */
      heading: string
      /** Per-source CTA label (same string reused on all cards). */
      cta: string
      /** Per-source short blurb used in both the card body and the
       *  ItemList JSON-LD description. */
      items: {
        honeydue: { name: string; description: string }
        spendee: { name: string; description: string }
        cwmoney: { name: string; description: string }
        moneybook: { name: string; description: string }
        andromoney: { name: string; description: string }
        mobills: { name: string; description: string }
        manebo: { name: string; description: string }
        'simple-daily-money': { name: string; description: string }
        'fortune-city': { name: string; description: string }
        cashman: { name: string; description: string }
        '1money': { name: string; description: string }
        icost: { name: string; description: string }
        splitwise: { name: string; description: string }
        suishouji: { name: string; description: string }
      }
    }
    /** Index/hub page at /migrate (#939) — lists every source as a card so
     *  each per-source page sits 1 click from a crawlable hub. Card name/blurb
     *  reuse otherSources.items; only the hub's own hero + section heading
     *  live here. */
    hub: {
      /** Breadcrumb label for the hub node itself (#1523). */
      breadcrumbLabel: string
      heroKicker: string
      heroTitle: string
      heroSubtitle: string
      /** Heading above the all-sources card grid. */
      heading: string
    }
    /** Shared screenshot→ChatGPT→CSV walkthrough (#839 P2) — used by
     *  /migrate/simple-daily-money and any future non-CSV-export source. */
    chatgptWorkflow: {
      heading: string
      /** Sub-line in the collapsed <summary> — names the cost up front (#1011). */
      toggleHint: string
      intro: string
      substeps: readonly [string, string, string, string]
      promptLabel: string
      prompt: string
      copy: string
      copied: string
      formatLabel: string
      formatExample: string
      note: string
      /** Closing line — the real importer lives in post-login settings (#1011). */
      settingsHint: string
    }
    /** Per-source landing page copy — hero + 3-step walkthrough + optional
     *  per-source extras (e.g. honeydue.intro, cwmoney.templateDownloadLabel).
     *  Hero h1 / steps live here; SEO `<title>`/`<meta>` live in seo.migrate.*. */
    pages: Record<import('@/lib/migrate/sources').MigrateSlug, MigrateBasePageCopy>
  }

  /** Per-page SEO strings — title / description / ogDescription used by
   *  generateMetadata in each app/[locale]/*\/page.tsx. Not rendered in UI. */
  seo: {
    landing: {
      title: string
      description: string
      ogDescription: string
    }
    signIn: {
      title: string
      description: string
      ogDescription: string
      /** `<head>` metadata for `/sign-in?from=invite` — the redirect target
       *  when an invite link is opened while signed out. Deliberately as
       *  generic as invite.meta (no group / inviter name), and always
       *  `robots: noindex` since it's a per-token entry point (#1016). */
      invite: {
        title: string
        description: string
        ogDescription: string
      }
    }
    terms: {
      title: string
      description: string
    }
    privacy: {
      title: string
      description: string
    }
    /** SEO copy for the per-source /migrate landing pages. */
    migrate: Record<import('@/lib/migrate/sources').MigrateSlug, {
      title: string
      description: string
      ogDescription: string
    }>
    /** SEO copy for the /migrate hub/index page (#939). */
    migrateHub: {
      title: string
      description: string
      ogDescription: string
    }
    /** SEO copy for the /use-case hub/index page (#1057). */
    useCaseHub: {
      title: string
      description: string
      ogDescription: string
    }
    /** SEO copy for /use-case/* situational landing pages (#851). */
    useCase: Record<import('@/lib/use-case/cases').UseCaseSlug, {
      title: string
      description: string
      ogDescription: string
    }>
    /** SEO copy for /features/outing (#1633). */
    featureOuting: {
      title: string
      description: string
      ogDescription: string
    }
    featureShortcuts: {
      title: string
      description: string
      ogDescription: string
    }
  }

  /** Shared shell + per-slug copy for /use-case/* situational SEO pages (#851).
   *  80% shared structure; slug-specific fields are heroTitle, heroSubtitle,
   *  painPoints, features copy, faq. */
  useCase: {
    /** Top-bar back link. */
    backToHome: string
    /** Feature highlight labels — shared across all slugs. */
    features: {
      split: { title: string; body: string }
      trip: { title: string; body: string }
      asset: { title: string; body: string }
      realtime: { title: string; body: string }
      encrypt: { title: string; body: string }
      history: { title: string; body: string }
    }
    /** Shared section headings. */
    featuresHeading: string
    faqHeading: string
    ctaLabel: string
    otherCases: {
      heading: string
    }
    /** /use-case hub/index page (#1057) — one entry point listing every
     *  situation, mirroring the /migrate hub. `name` doubles as the middle
     *  breadcrumb leaf name on each per-slug page (#1058). */
    hub: {
      heroKicker: string
      heroTitle: string
      heroSubtitle: string
      /** Heading above the all-situations card grid. */
      heading: string
      /** Per-card read-more label. */
      cardCta: string
      /** Breadcrumb label for the hub node itself (#1058). */
      breadcrumbLabel: string
      items: Record<import('@/lib/use-case/cases').UseCaseSlug, {
        name: string
        description: string
      }>
    }
    /** Per-slug copy. */
    pages: Record<import('@/lib/use-case/cases').UseCaseSlug, {
      heroKicker: string
      heroTitle: string
      heroSubtitle: string
      painPoints: readonly [
        { heading: string; body: string },
        { heading: string; body: string },
        { heading: string; body: string },
      ]
      faq: readonly [
        { question: string; answer: string },
        { question: string; answer: string },
        { question: string; answer: string },
      ]
    }>
  }

  /** #1633 — public outing feature page /features/outing. Copy facts are limited to
   *  docs/superpowers/specs/group-outing-design.md; never claim pricing, encryption,
   *  realtime, custom splits or multiple currencies, and never show a fold amount (#1634). */
  featureOuting: {
    heroKicker: string
    heroTitle: string
    heroSubtitle: string
    ctaLabel: string
    howLink: string
    /** Last crumb + BreadcrumbList name. */
    breadcrumbLabel: string
    howHeading: string
    /** HowToStep name template, contains `{n}`. */
    howToStepName: string
    /** Opening direct answer (#1725): a question heading plus a self-contained
     *  answer an AI engine can quote as-is. Same fact limits as the rest. */
    answerQuestion: string
    answer: string
    /** Worked example (#1725), rendered as text from OUTING_MOCK through the
     *  product's split/settle functions. Placeholders: intro `{outing}` `{count}`
     *  `{expenses}`; total `{total}` `{share}`; settleLead `{n}`; outcome `{share}`. */
    example: {
      heading: string
      intro: string
      cols: { item: string; paidBy: string; amount: string }
      total: string
      settleLead: string
      outcome: string
    }
    steps: readonly [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ]
    walkthrough: {
      stepsLabel: string
      pause: string
      play: string
    }
    /** Texts inside the aria-hidden phone illustration. `{name}` = payer. */
    mock: {
      nameFieldLabel: string
      chatMessage: string
      linkChip: string
      claimed: string
      expensesTitle: string
      settleTitle: string
      paidBy: string
      splitEvenly: string
    }
    scenariosHeading: string
    scenarios: readonly [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ]
    foldHeading: string
    foldBody: string
    /** Number-free diagram labels (#1634: no fold amount anywhere). */
    fold: { ledger: string; chip: string }
    friendsHeading: string
    friends: readonly [string, string, string, string]
    faqHeading: string
    faq: readonly [
      { question: string; answer: string },
      { question: string; answer: string },
      { question: string; answer: string },
      { question: string; answer: string },
      { question: string; answer: string },
      { question: string; answer: string },
    ]
    closingHeading: string
    /** Row on /use-case/travel, /use-case/aa-split, the /use-case hub and /migrate/splitwise (#1724). `name` carries the outing search phrase. `cta` is the screen-reader text. */
    crossLink: { name: string; description: string; cta: string }
    /** Quiet text links: outing share page (shareLink) and in-app empty state (emptyLink). */
    entries: { shareLink: string; emptyLink: string }
  }

  /** #1750 - public shortcuts guide /features/shortcuts. Copy facts are limited to
   *  docs/shortcuts/linepay-quick-add.md and lib/quickAdd.ts. Never write 自動記帳 / 綁定 /
   *  串接 or claim encryption: Futari reads no payment data, the Shortcut only opens
   *  Add Expense. The guide must not name another mobile platform
   *  (Apple Guideline 2.3.10: the iOS shell opens this page). `linePay` is zh-TW only:
   *  the other locales keep the same keys with empty values (the key-parity test needs
   *  them) and the page omits the section when `heading` is empty. */
  featureShortcuts: {
    heroKicker: string
    heroTitle: string
    heroSubtitle: string
    breadcrumbLabel: string
    referenceHeading: string
    /** HowToStep name template, contains `{n}`. */
    howToStepName: string
    answerQuestion: string
    answer: string
    /** Names of the Shortcuts variables as the guide calls them; they go into the example URL. */
    vars: { amount: string; merchant: string }
    /** #1921 opening animation: the visible step list, and the sample merchant in the phone. */
    flow: { stepsLabel: string; steps: readonly string[]; sampleMerchant: string }
    applePay: {
      heading: string
      intro: string
      steps: readonly { title: string; body: string; art: ShortcutArt; legacy?: { summary: string; body: string } }[]
      foreignNote: string
      /** #1921: under the three diagrams. */
      artNote: string
    }
    applePayUrl: {
      heading: string
      intro: string
      steps: readonly { title: string; body: string }[]
      urlLabel: string
    }
    linePay: {
      heading: string
      intro: string
      /** Variable name of the optional description step. */
      noteVar: string
      steps: readonly { title: string; body: string; art?: ShortcutArt }[]
    }
    web: { heading: string; body: string; urlLabel: string }
    params: {
      heading: string
      intro: string
      cols: { param: string; rule: string; fallback: string }
      rows: readonly { param: string; rule: string; fallback: string }[]
      categoriesHeading: string
      catCols: { id: string; name: string }
      fixedNote: string
    }
    whenNot: { heading: string; intro: string; items: readonly string[] }
    trouble: {
      heading: string
      cols: { symptom: string; cause: string }
      rows: readonly { symptom: string; cause: string }[]
    }
  }

  /** #1156 — localized server-action errors, resolved by `describeError`.
   *  Keys are the wire codes thrown via `actionError()` (lib/action-errors.ts),
   *  so they stay snake_case on purpose. `{name}` placeholders are filled from
   *  the params encoded after the code. Kept in its own top-level namespace so
   *  unrelated locale edits don't collide with it. */
  errors: {
    actions: {
      group_not_found: string
      payer_not_in_group: string
      payer_not_in_trip_ledger: string
      recipient_not_in_group: string
      record_not_found: string
      record_deleted_or_missing: string
      amount_not_positive: string
      amount_invalid: string
      amount_too_large: string
      outing_not_found: string
      outing_not_active: string
      outing_epoch_closed: string
      outing_participant_not_found: string
      outing_participant_limit: string
      group_full: string
      inviter_not_member: string
      invite_conflict: string
      outing_name_empty: string
      outing_name_too_long: string
      outing_participant_name_empty: string
      outing_participant_name_too_long: string
      outing_share_empty: string
      outing_settlement_same_party: string
      outing_description_too_long: string
      outing_currency_changed: string
      outing_admin_only: string
      outing_viewing_past_chapter: string
      outing_expense_not_found: string
      outing_settlement_not_found: string
      outing_link_invalid: string
      outing_slot_taken: string
      outing_slot_bound: string
      outing_already_joined: string
      leave_active_outing: string
      category_empty: string
      category_invalid: string
      split_ratio_required: string
      split_ratio_out_of_range: string
      split_ratio_not_applicable: string
      split_ratio_invalid: string
      split_type_invalid: string
      profile_not_found: string
      /** #1782 — a person or participant name that is the system's left
       *  label (any language, after normalisation). */
      display_name_reserved: string
      fx_rate_not_set: string
      fx_rate_not_positive: string
      currency_unsupported: string
      currency_pair_same: string
      base_currency_locked: string
      current_epoch_not_found: string
      leave_active_trip: string
      trip_not_found: string
      trip_missing: string
      active_trip_not_found: string
      trip_ended: string
      trip_rate_missing: string
      trip_name_empty: string
      trip_name_too_long: string
      trip_in_past_epoch: string
      trip_move_to_past_epoch: string
      trip_end_before_start: string
      income_not_found: string
      recurring_rule_not_found: string
      pending_expense_not_found: string
      pending_expense_handled_elsewhere: string
      /** #1588 — confirming a pending expense card whose snapshot payer left the ledger. */
      pending_former_member: string
      rule_payer_not_member: string
      rule_recipient_not_member: string
      /** #1837 — recurring rule end date earlier than its start date. */
      recurring_ends_before_start: string
      pending_income_not_found: string
      pending_income_handled_elsewhere: string
      shortcut_pending_handled_elsewhere: string
      shortcut_pending_needs_note: string
      shortcut_pending_invalid: string
      review_month_locked: string
      review_message_locked: string
      asset_not_found: string
      aibutsu_not_found: string
      linked_asset_not_in_group: string
      linked_asset_deleted: string
      linked_vehicle_invalid: string
      primary_user_not_in_group: string
      plate_empty: string
      field_not_filled: string
      template_unknown: string
      policy_not_found: string
      policy_expiry_unset: string
      policyholder_not_member: string
      insured_not_member: string
      /** #1579 — editInsurance: a policy that has a 要保人 cannot be saved without one. */
      policyholder_required: string
      insured_child_invalid: string
      fuel_log_deleted_or_missing: string
      fuel_transaction_not_found: string
      import_source_unsupported: string
      import_row_invalid_type: string
      import_row_invalid_amount: string
      import_row_invalid_split_type: string
      import_row_invalid_payer: string
      import_row_invalid_split_ratio: string
      import_row_incomplete_fx: string
      import_row_invalid_date: string
      import_filename_invalid: string
      import_total_invalid: string
      import_empty: string
      import_batch_create_failed: string
      import_batch_id_invalid: string
      import_batch_not_found: string
      import_rollback_forbidden: string
      import_rollback_expired: string
      import_rollback_chapter_closed: string
      import_already_rolled_back: string
      invoice_mof_code_invalid: string
      invoice_mof_unavailable: string
      invoice_mof_verify_failed: string
      invoice_barcode_already_bound: string
      invoice_nickname_too_long: string
      invoice_carrier_not_found: string
      quiz_answers_malformed: string
      quiz_answers_incomplete: string
      quiz_question_out_of_range: string
      quiz_choice_out_of_range: string
      quiz_question_duplicate: string
    }
  }
}

export const zhTW: Translations = {
  signIn: {
    tagline: '帳本準備好了，邀請對方一起。',
    continueWithGoogle: '以 Google 帳號繼續',
    continueWithApple: '以 Apple 帳號繼續',
    authFailedNotice: '剛才的登入沒有完成，再試一次就好。',
    appleFallbackHint: 'Apple 登入沒有完成，可以再試一次。也可以改用 Google 登入；不過用 Apple 建立過的帳本，不會出現在 Google 帳號裡。',
    unreachableHint: '這次沒連上登入伺服器，可能是網路不太穩。稍等一下再試一次就好。',
    signingIn: '正在帶你進去',
    termsPrefix: '繼續即表示您同意我們的',
    termsLink: '服務條款',
    termsAnd: '與',
    privacyLink: '隱私權政策',
    // intentionally empty — 中文句子在「政策」名詞處自然收尾，無需 SOV 收尾詞
    termsSuffix: '',
    about: {
      s1Heading: '情侶 AA 制記帳，到底有沒有更好的辦法？',
      s1Body: [
        '我和太太在結婚前就開始 AA 了。那幾年試過不少 app——有的介面很漂亮，有的功能很齊全，但用到後來都有點卡。不是功能不夠，是每次打開來，都感覺那個 app 是設計給一個人用的。你得自己建群組、自己設分帳、自己追誰欠誰多少，像是把一個個人記帳工具硬拗成雙人用途。',
        '後來我就想，要不自己做一個。不是要做什麼偉大的產品，只是想要一個從一開始就假設「使用者是兩個人」的記帳工具。這就是 Futari 的起點。',
      ],
      s2Heading: '新婚夫妻的生活費怎麼分攤才不傷感情？',
      s2Body: [
        '每對伴侶的收入結構都不一樣，分攤方式也不會只有一種答案。',
        '有些人習慣對半切，一人一半，乾淨俐落；有些人薪水差距比較大，按比例比較公平——這個月你賺比較多，你多出一點，不是什麼大事，就是現實。也有人輪流結帳，「這頓我的，下頓你的」，或是某一方習慣負擔某類支出，另一方負擔另一類。',
        '我和太太現在是混用的：固定開銷按比例，出去吃飯有時候對半，出遊就另立帳本。沒有哪種方式最好，只有哪種方式最適合你們現在的狀態。Futari 支援這四種模式，不是要幫你決定怎麼分，而是讓你們選定之後，帳能記清楚。',
      ],
      s3Heading: '我們以前用 Excel 記旅行帳，直到有了旅行子帳本',
      s3Body: [
        '出國旅行是最容易讓帳亂掉的場景。平常 AA 已經記得差不多了，一出國，訂房他付、計程車我付、行程中間各種零碎消費——回來之後不知道誰多出了多少，要對帳就得翻回去一筆一筆找。',
        '我們以前的解法是開一個旅行專用的 Excel，回國再手動整理。有用，但麻煩，而且有幾次根本懶得整理就算了。',
        '旅行子帳本是我在做 Futari 的過程中最興奮的功能之一。旅行的錢跟日常帳分開，回來之後清楚看到這趟誰出了多少、差多少，一目瞭然。下次計畫旅行，還可以翻回來看上次的開銷大概是什麼量級，很實用。',
      ],
      s4Heading: '車輛費用怎麼跟日常帳分開又不失聯？',
      s4Body: [
        'PTT 的記帳版偶爾會看到有人問：車輛相關的費用要怎麼記？油錢、停車、保養、保險——這些支出的頻率和金額都不規律，混在日常帳裡很快就看不清楚，但又不想開太多帳本搞得更複雜。',
        'Futari 的設計是讓每筆支出可以關聯車輛，油耗也可以順手記下來。日常帳和車輛帳不是完全切開的兩件事，而是同一筆支出多了一個標記。想看這個月車花了多少，篩一下就出來了；不想特別管，正常記帳就好。',
        '如果你們有一台共同的車，這個設計應該會讓你鬆一口氣。',
      ],
      s5Heading: '每一筆支出背後，都是一個「我記得」',
      s5Body: [
        '幫對方買的那罐面膜、順路加的油、繳掉的網路費——這些事情如果只是數字，幾天後就什麼都不剩了。',
        'Futari 的每筆帳都可以留一句話。不需要很長，就是讓那筆帳有一點點重量。「妳說要試試看的」、「下雨天出去買的」、「你去出差那週」。記帳的人知道為什麼記，看帳的人也看得見那個當下。',
        '月底的帳目回顧，我比較不想把它叫做「對帳」。對帳聽起來像是在找問題、分配責任。我更想把它理解成：這個月你們一起做了什麼、去了哪裡、為彼此花了什麼。那些數字串起來，是一段共同生活的記錄。',
        '為你花的錢，我想讓你看見。',
      ],
      s6Heading: '記帳 app 會不會突然消失？我們的資料怎麼辦？',
      s6Body: [
        '這個擔心很合理。Honeydue 這幾年慢慢式微，Spendee 曾經讓用戶的資料憑空消失——如果你被這些事嚇過，你的警覺是對的。',
        'Futari 是我自己每天在用的工具，這是最直接的「有人在維護」的證明。不是說它永遠不會出問題，而是說背後有一個真實的人在意它能不能用。',
        '資料方面，Futari 支援 CSV 匯出：支出、進帳和結算，任何時候想帶走都可以，離開帳本之後也行。我不想用「我們不會消失」這種話來說服你，但我可以告訴你：這些紀錄不會被綁住。',
      ],
      s7Heading: 'Futari 是什麼，也是什麼不是',
      s7Body: [
        'Futari 是雙人優先的記帳工具。進來的就是兩個人共同的帳，沒有「我的帳」和「你的帳」的能見度分級，也沒有誰有權限、誰沒有權限的設計。這個選擇是刻意的——伴侶之間的帳，應該是共同的。',
        'Futari 不評判你們怎麼花錢。它不會推播「你這個月超支了」，不會給你消費評分，不會建議你少喝一杯咖啡。你們的消費習慣是你們自己的事。',
        '它也不是一個要幫你們「優化財務」的工具。它只是想陪著你們記下共同生活的每一筆帳，不多，也不少。',
      ],
      moreStoriesHint: 'Futari 還有 6 個故事，下次再來會是另一個。',
    },
    features: {
      c1Title: '今天誰付的？',
      c1Body: '日常 AA 不用靠記憶。每筆帳記下來，餘額自動算，誰欠誰多少一眼就清楚。',
      c2Title: '出國帳不跟日常混',
      c2Body: '旅行子帳本獨立記帳，回來清楚看這趟誰多付了多少，不用再翻聊天記錄對帳。',
      c3Title: '這筆是幫你買的',
      c3Body: '每筆帳可以留一句話。讓那個「順手幫你繳的」不只是數字，是一句記得。',
      c4Title: '你們的帳，只開放給你們倆',
      c4Body: '沒有「我的帳」跟「你的帳」之分。進來的就是共同的，沒有能見度分級。',
    },
    blog: {
      heading: '開發日誌',
      more: '更多日誌',
    },
    srTagline: ' · 兩個人的家計簿｜伴侶／夫妻共享記帳 App',
    srDescription:
      '專為伴侶、夫妻設計的雙人共享帳本。一起記錄日常開銷、自動分攤費用與 AA 制結算，掌握家庭預算、資產盤點、保險與愛車油耗紀錄。',
    aboutLabel: '關於 Futari',
    featuresLabel: 'Futari 能做的事',
    installHint: {
      cta: '也可以先加到主畫面',
      iosStep1: '點底部正中間的分享按鈕',
      iosStep2: '往下捲動，選「加入主畫面」',
    },
  },

  landing: {
    heroKicker: 'A COUPLE\'S LEDGER',
    taglineHtml: '兩個人，<br />一本帳。',
    bodyHtml: '為伴侶與夫妻設計的共同記帳。<br />日子一天天記下來，回頭看會很暖。',
    cta: '一起記錄',
    ctaHint: '免費 · 兩人一本帳 · 用 Google 或 Apple 繼續',
    alreadyHaveAccount: '已經有帳號 · 登入',
    appStoreCta: '在 App Store 下載',
    appStoreCtaHint: 'iPhone 與 iPad 都能用',
    playStoreCta: '在 Google Play 下載',
    playStoreCtaHint: '目前只在台灣上架',
    playBadgeAlt: 'Google Play 立即下載',
    downloadQrCaption: '用手機掃描下載',
    downloadQrAlt: '掃描後開啟 Futari 的下載頁面',
    playTrademark: 'Google Play and the Google Play logo are trademarks of Google LLC.',
    appStoreBadgeAlt: 'App Store 下載',
    appStoreTrademark: 'App Store is a service mark of Apple Inc., registered in the U.S. and other countries.',
    launchBanner: {
      text: 'Futari 的 Android App 上架了！',
      link: '到 Google Play 下載',
      closeAria: '關閉',
    },
    useWebVersion: '先用網頁版',
    trustEncrypted: '只開放給你們倆',
    trustFree: '免費使用',
    trustPwa: 'iPhone App · Android App · 網頁版',
    trust: {
      narrative: '你的記錄只屬於你們兩個人。我們不靠廣告，不賣資料。',
      encryption: {
        title: '只開放給你們倆',
        body: '帳本只對你們兩人的帳號開放。連線以 HTTPS 加密；寶寶本名、身分證字號這類機敏資料，會再加密一層才存進資料庫。',
      },
      portability: {
        title: '隨時帶走',
        body: '支出、進帳和結算都能匯出成 CSV，離開帳本之後也可以，不會被綁在這裡。',
      },
      forever: {
        title: '永久免費',
        body: '核心功能不收費，沒有隱藏條款。',
      },
    },
    featuresKicker: 'INSIDE ──',
    featuresTitle: '一本帳，承接生活的四種光',
    featuresSubtitleHtml: '從第一筆共同支出，到一起照顧的房子、車與每年保單，<br />都收進同一本帳裡。',
    f1Title: '雙人記帳',
    f1Body: '一筆一筆共同記下，自動分攤，可以對半也可以依比例。每月清楚結算，不必再對帳。',
    f2Title: '我們的愛物',
    f2Body: '家、車、孩子、寵物、植物，一起照顧的，都收進同一本帳，每筆相關支出自動歸戶。',
    f3Title: '守護保險',
    f3Body: '保護型、儲蓄型保單分頁，被保人、受益人、續期日，一頁看完每一份為對方留下的安排。',
    f4Title: '記帳統計',
    f4Body: '月度回顧、分類分佈、章節歷史。讓花過的錢自己說故事，一起回頭看走過的日子。',
    useCaseSection: {
      kicker: 'MADE FOR YOU ──',
      title: 'Futari 是為哪些人做的？',
      subtitle: '不只是記帳工具，而是你們生活情境的陪伴。',
      cohabitationTitle: '同居情侶',
      cohabitationBody: '同居生活費怎麼分最不傷感情？AA、按比例、任你選。',
      newlywedsTitle: '新婚夫妻',
      newlywedsBody: '結婚之後從日常帳本到愛物，一起看見兩個人的生活全貌。',
      petOwnersTitle: '寵物家庭',
      petOwnersBody: '毛孩的每一筆費用都值得被記住，清楚看見兩個人的心意。',
      seeAll: '看全部 10 種情境',
    },
    migrateSection: {
      kicker: 'FROM ELSEWHERE ──',
      title: '本來在用別的記帳工具？',
      subtitle: '原本記過的不用再記一次，把資料帶過來繼續寫。',
      honeydueTitle: '從 Honeydue 搬過來',
      honeydueBody: '更新節奏放緩了？把這幾年的記錄整批帶過來。',
      spendeeTitle: '從 Spendee 搬過來',
      spendeeBody: '雙人共享是內建免費的，不必再解鎖付費方案。',
      cwmoneyTitle: '從 CWMoney 搬過來',
      cwmoneyBody: '附上 Excel → CSV 範本，幾分鐘就能搬完。',
      seeAll: '看全部搬遷指南',
    },
    footerTrust: '只開放給你們倆 · 資料只屬於你們兩個',
    featuresOutingLink: '出遊分帳：丟一個連結，朋友不用下載 App',
    footerOutingLink: '出遊分帳',
    featuresShortcutsLink: '捷徑記帳：Apple Pay 付完款，金額和商家先幫你填好',
    footerUseCaseLink: '使用情境',
    footerShortcutsLink: '捷徑記帳',
    jsonLdAppName: 'Futari · 雙人記帳',
    jsonLdAlternateNames: ['Futari 家計簿', '情侶記帳 app', '夫妻記帳', '兩個人的家計簿', 'ふたり 家計簿', "Futari · couple's ledger"],
    jsonLdAppDescription:
      '專為伴侶、夫妻設計的雙人共享帳本。一起記錄日常開銷、自動分攤費用與 AA 制結算，掌握家庭預算、資產盤點、保險與愛車油耗紀錄。',
    jsonLdFeatureList: [
      '雙人共享記帳',
      '費用自動分攤與 AA 結算',
      '家庭資產盤點',
      '保險方案（保護型／儲蓄型）',
      '汽車與油耗紀錄',
      '定期收入',
      '離線瀏覽最近看過的頁面',
    ],
    stepsTitle: '三步，兩個人一起記',
    steps: [
      { title: '建立帳本', body: '用 Google 或 Apple 登入，幫你們的帳本取個名字。' },
      { title: '把邀請傳給對方', body: '把邀請連結傳過去；對方就在旁邊的話，讓他掃 QR Code。' },
      { title: '對方加入', body: '對方點開連結、登入，就和你記同一本帳。iPhone、Android 或網頁版都可以。' },
    ],
    stepsNote: '也可以先自己記，之後再邀請。',
    faqTitle: '常見問題',
    faq: [
      {
        question: '另一半也要下載嗎？用 Android 可以嗎？',
        answer:
          '不一定要下載。對方點開邀請連結、用 Google 或 Apple 登入就能加入，之後用 iPhone App、Android App 或網頁版都可以。兩個人用不同的手機，也能共用同一本帳。',
      },
      {
        question: '我們看得到彼此的哪些紀錄？',
        answer:
          '記在共用帳本裡的每一筆，你們兩個人都看得到。用 iPhone 捷徑送進「待確認」的花費，在你確認之前只有你自己看得到。',
      },
      {
        question: '要付費嗎？',
        answer:
          '不用。記帳、分攤、結算和邀請另一半都免費，也沒有廣告。',
      },
      {
        question: '資料安全嗎？',
        answer:
          '帳本只開放給你們兩人的帳號，連線以 HTTPS 加密；孩子的本名、身分證字號這類機敏欄位，會另外加密才存進資料庫。也可以隨時在設定裡刪除帳號。',
      },
      {
        question: '不想用了，資料帶得走嗎？',
        answer:
          '可以。在設定裡就能把支出、進帳和結算匯出成 CSV，離開帳本之後也能匯出。',
      },
    ],
    phoneMockBalanceCaption: 'YOU OWE T',
    phoneMockBalancePeriod: '本月 · 5 月',
    phoneMockFeed1Title: '晚餐 · 麻辣鍋',
    phoneMockFeed1Sub: '今天',
    phoneMockFeed2Title: '電費',
    phoneMockFeed2Sub: '昨天',
    phoneMockFeed3Title: '小白看醫生',
    phoneMockFeed3Sub: '5/11',
    exampleCardTitle: '週五晚餐 · 拉麵',
    exampleCardSub: '你付 · 各付一半',
    exampleCardAmount: '−840',
    exampleCardResult: '對方待還你 420',
    exampleCardCaption: '範例：週五晚餐 840 元，你付、各付一半，對方待還你 420 元。',
  },

  brand: {
    skipToMain: '跳到主要內容',
    homeLabel: 'Futari 首頁',
    breadcrumbLabel: '麵包屑導覽',
  },

  common: {
    cancel: '取消',
    save: '儲存',
    update: '更新',
    saving: '儲存中…',
    processing: '處理中…',
    delete: '刪除',
    confirm: '確認',
    done: '完成',
    me: '我',
    partner: '對方',
    leftPartnerLabel: '已離開的夥伴',
    you: '你',
    all: '全部',
    error: '發生錯誤',
    offlineError: '目前離線中，等網路回來再試一次',
    back: '返回',
    edit: '編輯',
    shared: '共用',
    formerPartner: '前伴侶',
    none: '無',
    deleteSoftDescription: '這個動作無法復原，紀錄會立即從帳本移除，並於約 1 年後由系統永久清除。',
    toast: {
      recorded: '已記錄 {amount}',
      updated: '已更新 {amount}',
      deleted: '已刪除這筆',
    },
    navigation: {
      next: '下一步',
      back: '上一步',
      confirm: '確認',
      cancel: '取消',
      retry: '重試',
    },
    unsavedChanges: {
      title: '剛剛填的內容還沒儲存',
      description: '現在離開，這次填的內容不會留下來。',
      discard: '捨棄',
      keepEditing: '繼續填寫',
    },
  },

  splitType: {
    even: '平分',
    allMine: '全部我的',
    allPartners: '全部對方的',
    mine: '我的',
    theirs: '對方的',
    weighted: '依比例分',
  },

  category: {
    dining: '飲食',
    clothing: '服飾',
    housing: '居住',
    transit: '交通',
    education: '教育',
    entertainment: '娛樂',
    health: '醫療',
    financial: '金融',
    other: '其他',
    settle: '還款',
  },

  incomeCategory: {
    salary: '薪水',
    bonus: '獎金',
    maturity: '滿期還本',
    dividend: '分紅',
    survival_annuity: '生存金',
    claim: '保險理賠',
    gift: '紅包禮金',
    refund: '退稅',
    sidehustle: '副業',
    other: '其他',
  },

  feed: {
    header: '最近紀錄',
    noFiltered: '沒有符合條件的紀錄',
    noRecordsTitle: '還沒有紀錄',
    noRecordsHint: '從第一筆開始 ─ 一杯咖啡、一頓晚餐都算數。日子一天天記下來，回頭看會很暖。',
    addFirst: '記第一筆',
    noIncome: '還沒記過家裡的收入',
    noFilteredAddHint: '這裡還沒有紀錄，按下方 + 開始記吧。',
  },

  firstRecordCard: {
    headline: '你們的第一筆。這是個開始，不是考試。',
    dismiss: '明白了',
    closeAriaLabel: '關閉提示',
  },

  modeToggle: {
    expense: '支出模式',
    income: '收入模式',
  },

  payerToggle: {
    label: '誰付的？',
  },

  dashboard: {
    shortcutPending: {
      sectionLabel: '捷徑送來的待確認',
      primaryAction: '記下',
      editAction: '改一下',
      editOnlyAction: '編輯後記下',
      skipAction: '跳過',
      noNoteHint: '沒有描述，請先編輯再記下',
      skipConfirmTitle: '跳過這張待確認？',
      skipConfirmDescription: '跳過後不會記進帳本，卡片也會消失。',
      expandAll: '展開全部（還有 {n} 筆）',
      collapse: '收合',
    },
    continuity: {
      reviewTitle: '月回顧',
      reviewLatest: '{month}的回顧 · 看一看',
      reviewReturn: '回到回顧',
      reviewEmpty: '記滿一個月後會在這裡',
      reviewAriaLatest: '月回顧：打開{month}的回顧',
      reviewAriaLatestNew: '月回顧：有新的回顧，打開{month}的回顧',
      reviewAriaIndex: '月回顧：打開回顧列表',
      tripTitle: '旅行',
      tripEmpty: '開始一趟旅行帳',
      tripAria: '旅行：前往旅行列表',
    },
    pendingSummary: { one: '{n} 筆待確認', other: '{n} 筆待確認' },
    soloHero: {
      monthLabel: '{month}記下',
      countLabel: { one: '{count} 筆', other: '{count} 筆' },
    },
    addExpense: '新增一筆',
    addIncome: '記一筆收入',
    filterLabel: '篩選',
    filterAriaLabel: '開啟篩選',
    burdenMe: '算我的',
    burdenPartner: '算對方的',
    payerFilterAriaLabel: '依誰付的篩選',
    burdenFilterAriaLabel: '依算誰的篩選',
    headerHint: {
      trip: '旅行',
      settings: '設定',
    },
    activeTripBanner: {
      kicker: '旅行進行中',
      singleStartedAt: '{date} 起 · 點開看這趟',
      singleStartedAtWithCurrency: '{date} 起 · {currency} · 點開看這趟',
      singleAriaLabel: '進入旅行：{name}',
      multipleHeading: { one: '{count} 段旅行進行中', other: '{count} 段旅行進行中' },
      multipleCta: '一起翻 ›',
      multipleAriaLabel: '查看 {count} 段進行中的旅行',
      emptyCta: '開始一段旅行',
      addAriaLabel: '新增旅行',
      collapseAriaLabel: '收合旅行卡',
      expandAriaLabel: '展開旅行卡',
    },
  },

  balanceHero: {
    monthlyIncome: '本月收入',
    countLabel: '筆數',
    countSuffix: '筆',
    recent: '最近',
    noRecord: '尚無紀錄',
    manage: '查看 ›',
    settleAriaLabel: '記錄還款 / 收款',
    settleLabel: '結算',
    partnerOwesYou: '待還你',
    youOwePartner: '待還對方',
    currentlyEven: '打平',
    currentlyLabel: '目前',
    modeSettledLabel: '現在',
    modeIncludePendingLabel: '結算後',
    modeToggleAriaLabel: '切換 顯示「現在」或「結算後」金額',
    expandAriaLabel: '展開摘要卡',
    collapseAriaLabel: '收合摘要卡',
  },

  soloBanner: {
    generating: '產生中…',
    sharedAndCopied: '已分享，連結也已複製',
    copied: '已複製連結',
    shareTitle: '一起用 Futari 記帳',
    shareText: '兩個人的共同帳本，點開連結就能加入。',
  },

  addSheet: {
    title: '新增紀錄',
    titleEdit: '編輯紀錄',
    amount: '金額',
    descPlaceholder: '描述（例：晚餐、雜貨）',
    descSuggestions: '描述建議',
    category: '分類',
    assetLink: '關聯愛物（選填）',
    splitMethod: '分攤方式',
    date: '日期',
    notesLabel: '備註（選填，兩人都看得到）',
    notesPlaceholder: '寫一句留給對方的話，或之後想記得的事',
    statusLabel: '狀態',
    statusSettled: '已付清',
    statusPending: '待結算',
    statusPendingHint: '待結算的紀錄不會算進兩個人的結算，確認付款後再改為已付清。',
    deleteOne: '刪除這筆',
    deleteConfirmTitle: '刪除這筆紀錄？',
    currency: '幣別',
    trip: '旅行',
    noTrip: '無旅行',
    errors: {
      amountRequired: '請輸入金額',
      amountTooLarge: '金額不能超過 {max}',
      descriptionRequired: '請輸入描述',
      noPartner: '伴侶尚未加入',
    },
  },

  compactRow: {
    pendingBadge: '待結算',
    iSettled: '我還款',
    partnerSettled: '{name} 還款',
    outingSettled: '出遊結算',
    tripSettledRecord: '{name} 結算',
    tripSettledRecordUnnamed: '旅行結算',
    youIncome: '你收入',
    partnerIncome: '{name} 收入',
    youPaid: '你付',
    partnerPaid: '{name} 付',
    trillion: '兆',
    hundredMillion: '億',
  },

  transactionFeed: {
    loading: '載入中…',
    loadMore: '載入更多',
    endOfFeed: '已是最早的紀錄',
    closeAriaLabel: '關閉',
    settlementFallback: '還款',
  },

  partnerToast: {
    recordedExpense: '{name} 剛剛記了一筆',
    recordedIncome: '{name} 剛剛記了一筆進帳',
  },

  bottomNav: {
    home: '首頁',
    records: '紀錄',
    assets: '愛物',
    settings: '設定',
    addAriaLabel: '新增一筆',
    navAriaLabel: '主要導覽',
  },

  miniCalendar: {
    prevMonth: '上個月',
    nextMonth: '下個月',
    prevYear: '上一年',
    nextYear: '下一年',
    prevDecade: '上一個十年',
    nextDecade: '下一個十年',
    selectMonth: '選擇月份',
    selectYear: '選擇年份',
    splitRatioAriaLabel: '分擔比例',
    dayViewTitle: '{year} 年 {month} 月 ˅',
    monthViewTitle: '{year} 年 ˅',
    monthLabel: '{month} 月',
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
  },

  splitTypeSelector: {
    groupAriaLabel: '分擔方式',
    ratioAriaLabel: '分擔比例',
    evenSub: '各付一半',
    partnerOwesYouAmount: '對方待還你 {amount}',
    youOwePartnerAmount: '你待還對方 {amount}',
    ratioNoAmount: '我 {me}%・對方 {other}%',
    allMineSelfPaid: '你自己花的，不會欠款',
    allMinePartnerPaid: '對方自己花的，不會欠款',
    allTheirsNoAmount: '對方欠你全額',
    allTheirsPartnerNoAmount: '你欠對方全額',
    allTheirsYouPaid: '對方欠你 {amount}',
    allTheirsPartnerPaid: '你欠對方 {amount}',
    meRatio: '我 {ratio}%',
    partnerRatio: '對方 {ratio}%',
    resetToDefault: '回到預設',
  },

  pendingIncomeStack: {
    heading: '這幾筆等你看看',
    collapse: '收合',
    expand: '展開全部（還有 {count} 筆）',
  },

  pendingIncomeCard: {
    confirm: '就這樣',
    edit: '改一下',
    skip: '跳過',
    skipTitle: '跳過 {date} {name}？',
    skipDescription: '這一期就不會出現在帳上，下一期照常提醒。',
    confirmError: '確認失敗',
    skipError: '跳過失敗',
  },

  logoutButton: {
    label: '登出',
    pending: '登出中…',
    title: '登出 Futari？',
    description: '下次需要重新用 Google 登入。未邀請對方加入的紀錄不會遺失。',
  },

  deleteAccountButton: {
    label: '刪除帳號',
    pending: '處理中…',
    title: '確定要刪除帳號？',
    description:
      '我們會在 14 天後移除你的資料。在那之前你隨時可以回來取消。如果曾和對方共用帳本，一起記下的紀錄會留給對方，對方已經離開的那段也一樣；你的名字會顯示為「已離開的夥伴」。',
  },

  accountDeletionBanner: {
    message: '你的帳號預計於 {date} 移除。',
    cancel: '取消刪除',
  },

  shellUpdateNotice: {
    message: 'App 版本較舊，更新後可以使用最新的功能。',
    dismissAriaLabel: '關閉提示',
  },

  splitRatioSection: {
    meSuffix: '（我）',
    partnerSuffix: '（對方）',
    ariaLabel: '預設分攤比例',
  },

  errorPage: {
    retry: '重試',
    subtitle: '請稍後再試一次',
    dashboard: '載入儀表板失敗',
    records: '載入紀錄失敗',
    settings: '載入設定失敗',
    trips: '載入旅行失敗',
    assets: '載入愛物失敗',
    review: '載入月度回顧失敗',
    refLabel: '錯誤代碼',
  },

  assetListItem: {
    savingsBadge: '儲蓄',
    thisMonth: '本月',
    thisChapter: '這個章節',
    plateMaskedAriaLabel: '車牌已隱藏',
    lastRefuel: '上次加油 {date}',
    childAge: '{years} 歲 {months} 個月',
    petAge: '{years} 歲',
    petAgeMonths: '{months} 個月',
    petAgeUnderOneMonth: '未滿 1 個月',
    birthdayThisMonth: '🎂 本月生日',
    plantCompanionDays: '陪伴 {days} 天',
    insuranceGroups: {
      shortTermProtection: '保護型 · 一年期',
      longTermProtection: '保護型 · 多年期',
      savings: '儲蓄型',
    },
  },

  tripList: {
    title: '旅行',
    subtitle: '一趟一趟收下來，這段路就有自己的章節。',
    sectionActive: '進行中',
    sectionPast: '過去的旅行',
    endedTag: '已結束',
    dateRangeActive: '{startDate} 起,進行中',
    backAriaLabel: '返回旅行列表',
    empty: {
      heading: '還沒有旅行紀錄',
      body: '建一趟旅行，這段日子裡的每筆支出，就會自動收進來，回來再一起翻。',
    },
  },

  outingList: {
    title: '出遊',
    subtitle: '揪一團，一起把帳記乾淨。',
    sectionActive: '進行中',
    sectionPast: '過去的出遊',
    endedTag: '已結束',
    countTag: { one: '{count} 人', other: '{count} 人' },
    addCta: '開一個出遊',
    participating: {
      title: '我參與的出遊',
      hint: '朋友開的出遊，你從連結加入的。',
    },
    empty: {
      heading: '還沒有出遊',
      body: '揪朋友出門時，開一個出遊，誰付了什麼、誰該還誰，一起看得清楚。',
    },
  },

  outing: {
    participantsLabel: '參與者',
    transfersLabel: '誰付給誰',
    transferRow: '{from} → {to}',
    allSettled: '都結清了。',
    expensesLabel: '支出',
    paidByTag: '{name} 付',
    splitCountTag: { one: '{count} 人', other: '{count} 人' },
    untitledExpense: '一筆支出',
    emptyExpenses: '還沒有支出。',
    addExpense: '記一筆',
    addParticipant: '加一個人',
    settle: '標記還款',
    endOuting: '結束出遊',
    endedNote: '這次出遊已經結束。',
    coupleFoldNote: '結束後，你們倆的 {amount} 會折回主帳本。',
    endConfirmTitle: '結束這次出遊',
    foldSettlementNote: '出遊『{name}』結算',
    memberFallbackName: '成員',
    endConfirmBody: '結束後就不能再記帳了。你們倆之間的部分會折回主帳本，朋友的部分留在這裡結算。',
    rename: '改名',
    editExpense: '編輯支出',
    deleteExpense: '刪除這筆支出',
    deleteExpenseConfirmTitle: '刪除這筆支出？',
    deleteExpenseConfirmBody: '刪除後，每個人的淨額會重新計算。',
    settlementsLabel: '還款紀錄',
    deleteSettlementAria: '刪除還款 {row}',
    deleteSettlementConfirmTitle: '刪除這筆還款？',
    deleteSettlementConfirmBody: '{row}，{amount}。刪除後，每個人的淨額會重新計算。',
    share: {
      label: '分享連結',
      hint: '朋友點開連結，選自己的名字或加入自己，就能一起記。',
      copy: '複製連結',
      copied: '已複製連結',
      copyFailed: '沒能自動複製，可以直接選取上面的連結。',
      reset: '重設連結',
      resetConfirmTitle: '重設分享連結？',
      resetConfirmBody: '舊連結會立刻失效。已經加入的人不受影響，照常記帳。',
      resetConfirm: '重設',
      resetDone: '已換成新連結，舊連結不能再用了。',
      shareCta: '分享給朋友',
      message: '「{name}」的帳在這裡記，點開選你的名字，就能一起記。',
      messageCopied: '已複製訊息和連結，貼到群組就好。',
      qrShow: '顯示 QR code',
      qrHide: '收起 QR code',
      qrHint: '讓旁邊的朋友用手機相機掃，就能打開這次出遊。',
      qrAlt: '這次出遊的 QR code',
      unpicked: { one: '還有 {n} 個名字沒人選', other: '還有 {n} 個名字沒人選' },
      reshare: '再分享一次',
    },
    participant: {
      claim: {
        unclaimed: '未認領',
        claimed: '已認領',
        bound: '已綁帳號',
      },
      removedTag: '已移除',
      actionsAria: '{name} 的操作',
      release: '釋放',
      releaseConfirmTitle: '釋放「{name}」？',
      releaseConfirmBody: '目前認領這個名字的裝置會失去身分，朋友可以從連結重新認領。記過的帳都留著。',
      remove: '移除',
      removeConfirmTitle: '移除「{name}」？',
      removeConfirmBody: '之後的新支出不能再分給這個人，記過的帳都留著。',
    },
    form: {
      nameLabel: '出遊名稱',
      namePlaceholder: '例如：九份兩日',
      saveCreate: '開始',
      payerLabel: '誰付的',
      amountLabel: '金額',
      splitLabel: '分給誰',
      descriptionLabel: '備註（選填）',
      participantNameLabel: '名字',
      participantNamePlaceholder: '朋友的名字',
      saveParticipant: '加入',
      saveExpense: '記下',
      settleFromLabel: '誰還',
      settleToLabel: '還給誰',
      settleAmountLabel: '金額',
      saveSettle: '記下還款',
      confirmEnd: '結束出遊',
    },
  },

  tripSheet: {
    titleNew: '建立旅行',
    titleEdit: '編輯旅行',
    saveNew: '開始這趟',
    saveEdit: '保存變更',
    errors: {
      createFailed: '建立失敗',
      updateFailed: '更新失敗',
      codeBlank: '請輸入幣別代碼',
      codeDuplicate: '幣別不可重複',
      rateInvalid: '匯率必須是正數',
      rateInvalidInline: '請輸入大於 0 的匯率',
      maxCurrencies: '最多 {max} 個幣別',
    },
    nameLabel: '名稱',
    namePlaceholder: '例：東京 5 日',
    startDateLabel: '起始日',
    endDateLabel: '結束日（可選）',
    endBeforeStart: '結束日不可早於起始日',
    currenciesSectionTitle: '幣別與匯率',
    currenciesHint: '勾選這趟用得到的幣別。每行填「1 個此幣別 = 幾個基礎貨幣」(例：1 JPY ≈ 0.2 TWD)。改了匯率，舊紀錄保留當時的金額，只影響之後新增的紀錄。',
    currencyCountFormat: '{n} / {max}',
    addCustomCta: '+ 自訂幣別',
    footerNote: '這趟期間記錄的支出，會自動掛在這次旅行底下。',
    rateInverseFormat: '≈ 1 {default} = {inverse} {code}',
    rateAriaLabel: '{code} 對 {baseCode} 的匯率',
    basePill: '基礎貨幣',
    usedCountNote: { one: '已記過 {n} 筆；改匯率不影響舊紀錄', other: '已記過 {n} 筆；改匯率不影響舊紀錄' },
    customRow: {
      codeAriaLabel: '幣別代碼',
      codePlaceholder: 'VND',
      labelAriaLabel: '顯示名稱',
      labelPlaceholder: '越南盾（可選）',
      removeAriaLabel: '移除幣別',
    },
    presetLabels: {
      TWD: '台幣',
      CNY: '人民幣',
      USD: '美元',
      JPY: '日圓',
    },
  },

  /** Public outing share pages (#1558): /outing/<shareToken>, /outing/r/<outingId>. */
  outingPublic: {
    metaTitle: '出遊分帳 · Futari',
    metaDescription: '朋友傳來的出遊分帳連結。',
    whoAreYou: '你是哪一位？',
    whoAreYouHint: '選你的名字，就能一起記這次出遊的帳。',
    joinAs: '以「{name}」加入',
    slotTakenHint: '已經有人選了。如果這是你，請開這次出遊的人幫你釋放。',
    notListed: '名單上沒有你？',
    addSelfLabel: '你的名字',
    addSelfPlaceholder: '大家會看到這個名字',
    addSelfSave: '加入',
    endedLanding: '這次出遊已經結束，不能再加入。',
    endedNote: '這次出遊已經結束，帳目只能查看。',
    invalidTitle: '這個連結已經失效',
    invalidBody: '可能已經被重設。請向開這次出遊的人要新的連結。',
    noAccessTitle: '看不到這次出遊',
    noAccessBody: '這台裝置還沒加入這次出遊。請用朋友傳來的連結打開。',
    youTag: '你',
    bindTitle: '這是你嗎？',
    bindBody: '把「{name}」連到你的帳號，換手機也找得回這次出遊。',
    bindConfirm: '是我，連到帳號',
    bindDismiss: '不是我',
    signUpTitle: '之後也想找得到這次出遊？',
    signUpBody: '登入後，「{name}」會連到你的帳號。不登入也能繼續記。',
    signUpCta: '登入',
    ledgerInviteTitle: '這次的帳都在這裡了',
    ledgerInviteBody: 'Futari 平常是兩個人一起記帳用的。如果你也有想一起記的人，可以開一本兩個人的帳本。',
    ledgerInviteCta: '建立兩人帳本',
    ledgerInviteDismiss: '不用了',
  },

  tripDetail: {
    emptyActive: '這趟還沒有任何紀錄。點右下角的加號從這裡開始記。',
    emptyEnded: '這趟沒有留下任何紀錄。',
    currencyBreakdown: '幣別分擔',
    recordsSuffix: '筆',
    perSideContribution: '誰付了多少',
    youPaid: '你付了',
    partnerPaid: '{name} 付了',
    share: '分擔',
    perSideHint: '只計入已落地的紀錄;待結算的還沒進結算。',
    endTitle: '結束這趟旅行',
    endBody: '結束之後這趟還會留在列表裡,只是不再接新的紀錄。日期之後還能再編輯。',
    endDateLabel: '結束日',
    endConfirm: '確認結束',
    endDateBeforeStart: '結束日不可早於起始日({date})',
    endFailure: '結束失敗',
    editAriaLabel: '編輯這趟旅行',
    endIrreversibleNote: '結束之後無法復原。這趟的支出會以總結算的形式回到主帳本。',
    totalLabel: '這趟一共花了',
    baseCurrencyTag: '基礎貨幣 {code}',
    baseCurrencyTagTitle: '這趟以這個幣別結算',
    recordsCountLabel: '這趟的紀錄 · {n} 筆',
  },

  incomeSheet: {
    title: '記一筆收入',
    titleEdit: '編輯這筆收入',
    amountLabel: '收入金額',
    recipientPrompt: '誰的收入？',
    categoryLabel: '類別',
    policyLink: '關聯保單',
    selectPolicy: '選擇對應保單',
    maturityHint: '此筆會記入該保單的「拿回」累計',
    claimHint: '此筆會記入該保單的「理賠」紀錄',
    noPolicy: '尚無保單',
    insuranceBadge: '保險',
    noteLabel: '備註（選填）',
    notePlaceholder: '寫一句留給對方的話，或之後想記得的事',
    deleteIncome: '刪除這筆收入',
    deleteConfirmTitle: '刪除這筆收入？',
    errors: {
      amountRequired: '請輸入金額',
      amountTooLarge: '金額不能超過 {max}',
      saveFailed: '儲存失敗',
      missingPendingId: '缺少待確認收入 id',
    },
  },

  settlement: {
    debtorTitle: '我還多少？',
    creditorTitle: '{name} 還了 多少？',
    primaryRepay: '記錄還款',
    primaryReceive: '記錄收款',
    amountAriaLabel: '還款金額',
    editTitle: '編輯還款',
    amountLabel: '金額',
    dateLabel: '日期',
    deleteOne: '刪除這筆',
    deleteConfirmTitle: '刪除這筆還款？',
    errors: {
      exceedsDebt: '金額不能超過欠款',
      amountRequired: '請輸入金額',
      noPartner: '伴侶尚未加入',
    },
  },

  editTextSheet: {
    errorEmpty: '不能為空',
    saveFailed: '儲存失敗',
  },

  assetPickerSheet: {
    title: '選擇愛物',
    tablistAriaLabel: '選擇愛物',
    noneTitle: '不關聯',
    noneSubtitle: '這筆與任何愛物無關',
    loading: '載入中…',
    loadFailed: '載入失敗',
    emptyAibutsu: '還沒有愛物，先到「愛物」分頁新增。',
    emptyGuardian: '還沒有保單，先到「愛物 > 守護」分頁新增。',
    deletedSuffix: '（已刪除）',
  },

  records: {
    title: '紀錄',
    tabExpense: '支出',
    tabIncome: '收入',
    manageRecurringIncome: '定期收入',
    manageRecurringExpense: '定期支出',
    recurringShortcut: '定期',
    searchOpen: '搜尋紀錄',
    searchPlaceholder: '搜尋描述、備註',
    searchCancel: '取消',
    searchClear: '清除',
    offlineMoreNeedsNetwork: '再多紀錄需連線取得',
    monthPicker: {
      triggerLabel: '選擇月份',
      dialogLabel: '月份選擇器',
      prevYear: '前一年',
      nextYear: '下一年',
    },
    stats: {
      title: '支出統計',
      titleAll: '收支統計',
      titleIncome: '收入統計',
      empty: '這個月還沒有支出紀錄',
      emptySub: '翻翻其他月看看',
      viewByCategory: '分類',
      viewByAsset: '愛物',
      otherSpend: '其他支出',
      prevMonth: '上一月',
      nextMonth: '下一月',
      collapse: '收合統計',
      expand: '展開統計',
      summaryExpense: '支出 {amount}',
      summaryIncome: '收入 {amount}',
      summaryNetIncome: '淨收入 +{amount}',
      summaryNetExpense: '淨支出 {amount}',
      summaryNetEven: '持平',
      drillFilterLabel: '只看「{label}」',
      drillClearLabel: '取消篩選「{label}」',
      drillChipPrefix: '只看',
      drillChipClear: '取消篩選',
      drillAssetUnknown: '未命名',
      donutCenterTotal: '總計',
      trendExpense: '支出',
      trendIncome: '收入',
      trendNet: '累計結餘',
      trendChartLabel: '每日收支趨勢',
      pieChartLabel: '占比圓餅圖，共 {count} 項',
    },
  },

  filterSheet: {
    reset: '重設',
    title: '篩選',
    apply: '套用',
    payerSection: '誰付的',
    splitSection: '分攤',
    categorySection: '支出分類（可多選）',
    incomeCategorySection: '收入分類（可多選）',
    dateSection: '日期',
    dateThisMonth: '本月',
    dateLastMonth: '上月',
    dateAll: '全部',
    dateCustom: '自訂',
    dateCustomStart: '開始日期',
    dateCustomEnd: '結束日期',
    dateRangeAll: '全部時間',
    dateRangeChipPrefix: '日期',
    dateRangeClear: '清除日期範圍',
    assetSection: '愛物（可多選）',
    assetNone: '未歸屬',
    assetGroupSelectAll: '全選',
    assetGroup: {
      car: '車輛',
      house: '房子',
      living: '生命',
      item: '物品',
      coverage: '守護',
    },
    amountSection: '金額範圍',
    amountMinPlaceholder: '最低',
    amountMaxPlaceholder: '最高',
    amountMinLabel: '金額下限',
    amountMaxLabel: '金額上限',
    statusSection: '狀態',
    statusPending: '待結算',
    statusSettled: '已扣款',
    shareLink: '複製分享連結',
    shareCopied: '已複製到剪貼簿',
    shareFailed: '複製失敗，請稍後再試',
  },

  settings: {
    title: '設定',
    subtitle: '帳號 · 應用 · 資料',
    sectionGroup: '帳本',
    groupName: '帳本名稱',
    sectionMember: '成員',
    youSuffix: '（你）',
    sectionPersonal: '個人',
    addToHomeScreen: '加到主畫面',
    displayName: '顯示名稱',
    avatarVisibility: {
      title: '顯示我的頭貼',
      description: '關閉後改用名字的第一個字',
    },
    soloLockHint: '單人狀態下，每筆記錄都算你的。',
    defaultSplitLabel: '預設分攤方式',
    inviteCta: '邀請對方加入',
    /** #1546 — make the open invite link unusable (solo member section). */
    revokeInvite: {
      cta: '讓邀請連結失效',
      confirmTitle: '讓目前的邀請連結失效？',
      confirmBody: '已經傳出去的連結會打不開。之後可以再產生一條新的。',
      confirmLabel: '讓它失效',
      done: '邀請連結已失效',
      partnerJoined: '對方已經加入了',
      noneOpen: '目前沒有有效的邀請連結',
    },
    quickAccessRow: '個人與帳本設定',
    currency: '幣別',
    sectionApp: '應用',
    offlineBrowsing: '離線瀏覽',
    appearance: '外觀',
    appearanceSystem: '跟隨系統',
    appearanceLight: '淺色',
    appearanceDark: '深色',
    offlineHintOff: '在無網路時看不到歷史記錄。開啟後，最近瀏覽過的頁面會存在這台裝置上。',
    offlineHintOn: '無網路時可看最近一次連線時的記錄。資料只存在這台裝置；登出時會一併關閉並清除，重新登入後需要再開啟一次。',
    offlineToggling: '處理中…',
    offlineToggleError: '無法切換，請稍後再試',
    offlineUnsupported: '目前的瀏覽器不支援離線瀏覽',
    recurringIncome: '定期收入',
    recurringExpense: '定期支出',
    recurringSettings: '定期支出/收入設定',
    sectionData: '資料',
    trust: '資料安全',
    shortcutsGuide: '用捷徑記帳',
    shortcutKey: {
      navLabel: '捷徑金鑰',
      title: '捷徑金鑰',
      back: '返回',
      pageHeading: '捷徑金鑰',
      pageSubtitle: 'iPhone 捷徑用這把金鑰把花費送進你的待確認，你確認後才會記進帳本。待確認只有你自己看得到。',
      empty: '目前沒有金鑰。',
      generate: '產生金鑰',
      failed: '沒有成功，請稍後再試',
      current: {
        heading: '目前的金鑰',
        hintLabel: '結尾',
        createdLabel: '產生時間',
        lastUsedLabel: '最後使用',
        neverUsed: '還沒用過',
      },
      fresh: {
        heading: '新的金鑰',
        body: '金鑰只會顯示這一次，離開這頁就看不到了。現在複製，貼進捷徑裡。',
        inputLabel: '新的捷徑金鑰',
        copy: '複製',
        copied: '已複製',
        copyFailed: '沒辦法自動複製，請點一下金鑰，選取後手動複製',
      },
      shareWarning: {
        heading: '不要分享含金鑰的捷徑',
        body: '拿到金鑰的人，可以把花費送進你的待確認。如果你分享過含金鑰的捷徑，請重新產生一把。',
      },
      regenerate: {
        cta: '重新產生',
        confirmTitle: '重新產生金鑰？',
        confirmBody: '目前的金鑰會立刻失效，用它的捷徑要換上新的金鑰才能送出。',
        confirmLabel: '重新產生',
      },
      revoke: {
        cta: '撤銷金鑰',
        confirmTitle: '撤銷這把金鑰？',
        confirmBody: '用這把金鑰的捷徑會立刻無法送出。之後可以再產生一把。',
        confirmLabel: '撤銷',
      },
    },
    exportData: '匯出資料（CSV）',
    pastTimes: '過去的時光',
    trips: '旅行',
    tripsRow: {
      active: '{active} 段進行中',
      past: '過去 {past} 段',
      both: '{active} 段進行中 · 過去 {past} 段',
    },
    guardianBeta: {
      title: '開啟守護',
      description: '守護是把保單與保障好好收下的地方，還在 Beta 中。未來會成為訂閱功能，現在先體驗。隨時可以關掉，已經記下的保單會留著。',
    },
    dangerZone: {
      sectionTitle: '離開帳本',
      leaveCta: '我想離開這本帳本',
      removeCta: '移除對方',
      removeFlow: {
        title: '移除 {partner}',
        body: '{partner} 會離開這本帳本，帳本回到你一個人記錄。新的一段從現在開始；先前的紀錄留在原地，之後可以回頭查看。',
        bullets: [
          '{partner} 之後看不到這本帳本',
          '尚未接受的邀請連結會失效',
          '先前的紀錄留在這段章節裡，之後只能查看，不能再變動',
          '這個操作沒有辦法復原',
        ],
        typePromptPrefix: '請輸入「',
        typePromptSuffix: '」來確認',
        typePlaceholder: '移除',
        confirmText: '移除',
        removeButton: '確定移除',
        removing: '處理中…',
        cancel: '先不要',
      },
      swapBanner: {
        yourProposal: '你提出了身份互換，等對方確認',
        partnerProposal: '{partner} 提出了身份互換，等你確認',
        expiresOn: '{date} 前未確認會自動失效',
        cancelCta: '撤回',
        rejectCta: '拒絕',
        acceptCta: '接受並互換',
        processing: '處理中…',
        errorPrefix: '操作失敗：',
      },
      flow: {
        step: '第 {current} / {total} 步',
        back: '上一步',
        next: '下一步',
        close: '關閉',
        roleA: '主帳號',
        roleB: '副帳號',
        card1: {
          titleA: '你目前是這本帳本的「主帳號」',
          titleB: '你目前是這本帳本的「副帳號」',
          bodyA: '主帳號是建立這本帳本的人。為了保留兩人共同的歷史，主帳號不能直接離開——你需要先跟 {partner} 互換身份，才能以副帳號的身份離開。',
          bodyB: '副帳號是後來加入的人。如果你決定離開，可以直接離開，{partner} 會繼續持有這本帳本。',
        },
        card2: {
          title: '如果 {memberA}（主帳號）離開會發生什麼',
          body: '主帳號不能直接離開。如果 {memberA} 想離開，必須先發起身份互換，{memberB} 同意後兩人身份對調，{memberA} 才能以副帳號的身份離開。',
        },
        card3: {
          title: '如果 {memberB}（副帳號）離開會發生什麼',
          intro: '離開不可復原。離開時：',
          bullets: [
            '帳目要先結清為 0，才能離開',
            '{memberB} 名下的車、保單、房子會跟著走',
            '孩子、寵物、植物沒有歸屬欄位，會留在原帳本',
            '收支、結算和月回顧留言會完整留在這本帳本，離開後仍能回頭查看',
            '尚未接受的邀請連結會失效',
            '原帳本變回單人狀態，由 {memberA} 繼續使用',
          ],
          exportHint: '離開後，也能在「資料安全」頁匯出這段章節的支出、進帳和結算。想自己留一份，現在匯出也可以。',
          exportCta: '先匯出支出、進帳和結算',
        },
        card4: {
          title: '確定這些都是你跟對方一起想要的嗎？',
          body: '離開帳本是兩個人的事。再聊聊也沒關係——這個按鈕，永遠都在。',
          yesB: '是的，我要離開',
          yesASwap: '是的，先發起身份互換',
          no: '還沒，先回去',
        },
        finalConfirm: {
          title: '最後一步',
          balanceOk: '帳目已結清，可以離開',
          balanceNotZero: '還有 {amount} 沒結清。要先在主畫面結算為 0，才能離開。',
          settleCta: '前往主畫面結算',
          typePromptPrefix: '請輸入「',
          typePromptSuffix: '」來確認',
          typePlaceholder: '離開',
          confirmText: '離開',
          leaveButton: '確定離開',
          leaving: '處理中…',
        },
        swapProposed: {
          title: '已送出互換邀請',
          body: '等 {partner} 確認後，再回到設定走一次離開流程。提議 7 天內有效，你也可以在「離開帳本」面板隨時撤回。',
          ok: '知道了',
        },
      },
      errors: {
        swapAlreadyPending: '已經有一個身份互換提議了',
        noPendingSwap: '沒有等待中的互換提議',
        swapExpired: '這個提議已過期',
        cannotConfirmOwnProposal: '不能自己接受自己的提議',
        notAMember: '你不是這本帳本的成員',
        onlyMemberBCanLeave: '只有副帳號可以離開，請先發起身份互換',
        onlyMemberACanRemove: '只有主帳號可以移除對方',
        balanceNotZero: '還有差額沒結清，無法離開',
        soloGroup: '已經是單人帳本',
        activeTrip: '這本帳本目前有進行中的旅行，請先到「旅行」把它標記為結束，才能移除對方',
        activeOuting: '這本帳本目前有進行中的出遊，請先到「出遊」把它標記為結束，才能移除對方',
        fallback: '操作失敗，請稍後再試',
      },
    },
    import: {
      navLabel: '從其他 app 匯入',
      navSecondary: '舊紀錄搬家與匯入歷史',
      pageTitle: '從其他 app 匯入',
      pageSubtitle: '把過往的記錄一起帶進來',
      back: '返回設定',
      stepLabel: '第 {current} / {total} 步',
      historyLink: '查看匯入歷史',
      step1: {
        title: '選擇來源和檔案',
        subtitle: '原始檔在這台裝置的瀏覽器解析；按下確認前，不會寫入帳本。',
        rollbackNote: '匯入後 24 小時內，可從匯入歷史整批復原。',
        sourceLabel: '匯出來源',
        sources: {
          honeydue: 'Honeydue',
          spendee: 'Spendee',
          cwmoney: 'CWMoney',
          andromoney: 'AndroMoney',
          manebo: 'Manebo（まねーぼ）',
          splitwise: 'Splitwise',
          generic: '通用 CSV',
        },
        uploadPrompt: '拖檔案到這裡，或點選下方按鈕',
        uploadButton: '選擇 CSV 檔案',
        parsing: '解析中…',
        fileSelected: '已選：{name}',
        summary: '共 {total} 筆 · 有效 {valid} 筆 · 失敗 {invalid} 筆',
        sourceDetected: '偵測到來源：{source}',
        invalidNote: '有問題的列會略過，不會匯入。',
        retryCta: '換一個檔案',
        parseError: '解析失敗，請確認檔案格式或換一個檔案重試',
      },
      step2: {
        title: '類別對照',
        subtitle: '把來源的類別，對應到家計簿裡的類別',
        sourceColumn: '來源類別',
        targetColumn: '對應到',
        rowCount: { one: '{count} 筆', other: '{count} 筆' },
        keepOriginal: '其他',
      },
      step3: {
        title: '付款人與分攤方式',
        subtitle: '為這次匯入的紀錄統一指定預設值',
        payerLabel: '預設付款人',
        payerHint: '可在匯入完成後逐筆修改',
        payerSoloHint: '單人狀態下，付款人都是你',
        splitLabel: '預設分攤方式',
        splitOptions: {
          all_mine: '全部我的',
          all_theirs: '全部對方的',
          half: '一人一半',
        },
        soloHint: '單人狀態下固定為「全部我的」',
      },
      step4: {
        writeNotice: '按下確認後，整理後的資料才會送出並寫入帳本。',
        rollbackNote: '這批匯入後 24 小時內，可從匯入歷史整批復原。限目前章節。',
        soloNote: '伴侶加入後會開新章節，這批就不能復原了。',
        title: '預覽並確認',
        subtitle: '先看一下前幾筆，沒問題就把它們留下來',
        tableHeader: {
          date: '日期',
          description: '說明',
          category: '類別',
          amount: '金額',
          type: '類型',
        },
        typeExpense: '支出',
        typeIncome: '收入',
        moreRows: { one: '還有 {count} 筆未顯示', other: '還有 {count} 筆未顯示' },
        confirmCta: { one: '確認匯入 {count} 筆', other: '確認匯入 {count} 筆' },
        confirming: '匯入中…',
        summary: { one: '預計寫入 {count} 筆 · {invalid}', other: '預計寫入 {count} 筆 · {invalid}' },
        summaryInvalid: { one: '失敗 {n} 筆會保留紀錄', other: '失敗 {n} 筆會保留紀錄' },
      },
      result: {
        successHeading: '匯入完成',
        successBody: { one: '已寫入 {count} 筆紀錄', other: '已寫入 {count} 筆紀錄' },
        rollbackHint: '{deadline} 前可整批復原',
        rollbackCta: '整批復原',
        returnHint: '之後要復原：設定 → 從其他 app 匯入 → 匯入歷史',
        rollbacking: '復原中…',
        doneCta: '回到設定',
      },
      rollbackSummary: {
        title: '整批復原這次匯入？',
        fileName: '檔案：{fileName}',
        importedAt: '匯入時間：{importedAt}',
        importedCount: { one: '當時入帳：{count} 筆', other: '當時入帳：{count} 筆' },
        dateRange: '交易日期：{start} 至 {end}',
        dateSingle: '交易日期：{start}',
        deadline: '復原期限：{deadline}',
        impact: { one: '現在會移除：這批仍在帳本裡的 {remaining} 筆，餘額會重新計算。', other: '現在會移除：這批仍在帳本裡的 {remaining} 筆，餘額會重新計算。' },
        done: '已整批復原',
      },
      history: {
        title: '匯入歷史',
        empty: '還沒有匯入過任何資料',
        rolledBack: '已復原',
        completed: '已完成',
        rollbackableTag: '24 小時內可復原',
        expiredTag: '已超過復原時效',
      },
      errors: {
        parseFailed: '解析檔案時遇到問題',
        submitFailed: '寫入時遇到問題，請稍後再試',
        rollbackFailed: '復原失敗，請稍後再試',
        noValidRows: '這個檔案沒有可匯入的紀錄',
        missingColumns: '這個檔案少了這些欄位：{columns}。請確認匯出時選的是 CSV，也選對了來源',
      },
    },
  },

  postLeave: {
    partnerLeftHeading: '{partner} 已離開',
    partnerLeftBody: '到目前為止的記錄都還在。從這裡開始，是你一個人的時光。',
    welcomeSoloHeading: '歡迎回到一個人',
    welcomeSoloBody: '先前的紀錄留在原本的帳本，隨時可以回頭看。從今天起，可以慢慢來。',
    removedPartnerHeading: '回到一個人',
    removedPartnerBody: '帳本完整地留著。從今天起，可以慢慢來。',
    dismissAria: '關閉',
    newLedgerName: '家計簿',
  },

  androidBetaInvite: {
    heading: 'Android App 上架了',
    body: '你用 Android 開 Futari。想改用 App，到 Google Play 下載。',
    cta: '在 Google Play 下載',
  },

  androidBeta: {
    metaTitle: 'Android App',
    title: 'Futari 的 Android App 已上架',
    body: '封閉測試已經結束，謝謝每一位幫忙測試的人。Android App 已在 Google Play 上架。',
    useWebVersion: '先用網頁版',
    outingLine: 'Futari 的 Android App 已在 Google Play 上架',
  },

  pastTimes: {
    title: '過去的時光',
    back: '返回',
    intro: '這本帳本有過好幾段時光。每一段都是當時的你們留下來的。',
    readOnlyNote: '翻過去的章節會照當時的樣子留著，可以回來看，不再修改。',
    currentChapter: '現在 · 跟 {partner}',
    currentChapterSolo: '現在 · 一個人',
    chapterRange: '{start} – {end}',
    withPartner: '跟 {partner}',
    soloLabel: '一個人',
    enterCta: '看看那段時光',
    bannerHeading: '你正在看 {start} – {end} 的過去',
    bannerExitCta: '回到現在',
    empty: '還沒有過去的時光。第一段才剛開始。',
    exportHint: '想留一份自己的紀錄，可以把這些章節裡的支出、進帳和結算匯出成 CSV。',
    exportCta: '匯出支出、進帳和結算',
    hideName: {
      title: '我在已離開帳本裡的名字',
      hint: '已離開的帳本裡，已結束的那幾段時光與出遊名單上，你的名字可以改成顯示「已離開的夥伴」。',
      cta: '改成「已離開的夥伴」',
      confirmTitle: '改成「已離開的夥伴」？',
      confirmBody: '已離開的帳本裡，目前已結束的那幾段時光與出遊名單上，你的名字會顯示為「已離開的夥伴」。之後才結束的時光不會跟著改。這個改動無法還原。',
      confirmCount: '這次會改到 {chapters} 段時光、{outings} 份出遊名單。',
      confirmLabel: '確定更改',
      pending: '處理中…',
      done: '已改成「已離開的夥伴」。',
      failed: '沒有改成，請稍後再試。',
    },
  },

  csvExport: {
    preparing: '準備中…',
    failed: '匯出失敗，請稍後再試',
    filenamePrefix: 'futari-transactions',
    columns: {
      type: '類型',
      date: '日期',
      description: '說明',
      amount: '金額',
      currency: '幣別',
      originalAmount: '原幣金額',
      originalCurrency: '原幣別',
      category: '分類',
      person: '付款／收款人',
      settlementTo: '給誰（結算）',
      myShare: '我的分攤',
      theirShare: '對方分攤',
      status: '狀態',
      notes: '備註',
      chapter: '章節',
    },
    types: {
      expense: '支出',
      income: '進帳',
      settlement: '結算',
    },
    chapter: '{start} – {end}・{who}',
    chapterOngoing: '至今',
  },

  assets: {
    title: '愛物',
    empty: {
      title: '還沒有愛物',
      body: '新增一台車、寵物、孩子或保單，開始記錄花在他們身上的時間與心意。',
    },
    section: {
      property: '家裡的',
      living: '一起照顧的',
      coverage: '保障',
      items: '物品',
    },
    tabs: {
      aibutsu: '愛物',
      guardian: '守護',
    },
    tabEmpty: {
      aibutsuHint: '還沒有愛物。從右下角開始記下第一個。',
      guardianHint: '還沒有保單。守護愛物的保障也可以一起記下。',
    },
    guardianGated: {
      title: '守護還在 Beta',
      body: '保單與保障的紀錄都收在這裡。在設定中開啟「守護（Beta）」，就能一起照顧。',
      cta: '前往設定開啟',
    },
    addCar: '新增車輛',
    addSecondCar: '加入第二輛車',
    addHouse: '新增房屋',
    addChild: '新增孩子',
    addPet: '新增寵物',
    addPlant: '新增植物',
    addItem: '新增物品',
    typeFilterAll: '全部',
    insuranceList: {
      insuredPrefix: '被保人 {name}',
      annualPremium: '年繳 {amount}',
      savingsCumulative: '累積投入 {amount}',
      savingsMaturedBadge: '繳費期滿',
      activeBadge: '繳費中',
      sumInsuredShort: '保額 {amount}',
      yearsLeft: '剩 {n} 年',
      expired: '已到期',
      singleYearLabel: '單年期',
      daysLeftWarning: '剩 {n} 天',
      daysLeftUrgent: '{date} 到期 · 剩 {n} 天',
      expiredBadge: '已到期',
      nextPaymentBadge: '繳費剩 {n} 天',
      renewAction: '已續保',
      lapseAction: '已停止',
      renewTitle: '已續保？',
      renewDescription: '保單迄會 +1 年。若有新的保單號可順便更新，沒有就留空。',
      renewPolicyNoLabel: '新保單號（選填）',
      renewPolicyNoPlaceholder: '沿用原號可留空',
      renewConfirm: '已續保',
      renewError: '續保失敗，請再試一次',
      lapseTitle: '已停止這份保單？',
      lapseDescription: '保單將從列表中移除，仍可從詳細頁找回。',
      lapseConfirm: '已停止',
      lapseError: '停止失敗，請再試一次',
      insuredShort: '保 {name}',
      policyHolderFormer: '前伴侶',
      annualLabel: '年繳',
      timelineStarts: '生效',
      timelineEnds: '到期',
      timelinePaid: '已繳',
      timelinePaidYears: '{paid} / {term} 年',
      timelineSumInsured: '保額',
      timelineInvested: '已投入',
      timelineTarget: '目標',
      summaryAnnualPremium: '年繳保費',
      summaryPolicyCount: { one: '共 {count} 張保單', other: '共 {count} 張保單' },
      summaryNextRenewal: '下次續約',
      summaryDaysUntil: { one: '{days} 天後', other: '{days} 天後' },
    },
  },

  recurringIncome: {
    title: '定期收入',
    back: '返回',
    empty: {
      hint: '還沒設定定期收入',
      cta: '新增第一個',
    },
    rule: {
      pausedHint: '已暫停',
      intervalEveryMonth: '每月',
      intervalEveryQuarter: '每季',
      intervalEveryHalfYear: '每半年',
      intervalEveryYear: '每年',
      intervalEveryNMonths: { one: '每 {n} 個月', other: '每 {n} 個月' },
      dayLabel: '{day} 號',
      nextDate: '下次 {date}',
    },
    pending: {
      sectionLabel: '這幾筆等你看看',
      primaryAction: '就這樣',
      editAction: '改一下',
      skipAction: '跳過',
      skipConfirm: '跳過 {date} 的 {description}？',
      expandAll: '展開全部（還有 {n} 筆）',
      collapse: '收合',
    },
    sheet: {
      titleNew: '新增定期收入',
      titleEdit: '編輯定期收入',
      amountLabel: '固定金額',
      recipientPrompt: '誰的收入？',
      categoryLabel: '類別',
      intervalLabel: '週期',
      dayOfMonthLabel: '每月幾號',
      dayOfMonthFallbackHint: '沒有 {day} 號的月份，會在月底那天記下。',
      dayAriaLabel: '{day} 號',
      dayFallbackTitle: '沒有這個號數的月份，會在月底那天記下',
      sourceLabel: '來源名稱（選填）',
      sourcePlaceholder: '公司名稱或薪資來源',
      startsOnLabel: '開始日期',
      endsOnLabel: '結束日期（選填）',
      assetLabel: '關聯保單（選填）',
      assetNone: '無',
      pauseAction: '暫停',
      resumeAction: '恢復',
      deleteRuleAction: '刪除規則',
      deleteConfirmTitle: '刪除這個定期規則？',
      deleteConfirmDescription: '還沒處理的待確認卡片會一起移除，已經記下的紀錄會留著。此動作無法復原。',
      editEffectHint: '改動從下一期開始套用。已經出現的待確認卡片，金額與日期維持原樣。',
      recipientFormerHint: '原本的收入歸屬已離開這本帳本，請重新選擇。',
      recipientFormerSoloHint: '原本的收入歸屬已離開這本帳本，儲存後會改記在你名下。',
      deleteConfirmDescriptionCount: '會一起移除 {count} 張待確認卡片，已經記下的紀錄會留著。此動作無法復原。',
      deleteConfirmDescriptionNone: '已經記下的紀錄會留著。此動作無法復原。',
      nextDatesPreview: '接下來：{dates}',
      nextDatesSeparator: '、',
      savedToast: '已儲存',
      savedToastNext: '已儲存，下次在 {date}',
    },
    errors: {
      amountRequired: '請輸入金額',
      saveFailed: '儲存失敗',
      operationFailed: '操作失敗',
      deleteFailed: '刪除失敗',
    },
    raceMessage: '對方剛剛確認了這筆',
  },

  trust: {
    title: '資料安全',
    back: '返回',
    pageHeading: '你們的資料，屬於你們倆',
    pageSubtitle: '我們的承諾，寫在這裡。',
    encryption: {
      heading: '只開放給你們倆',
      body: '帳本只對你們兩人的帳號開放。連線以 HTTPS 加密；寶寶本名、身分證字號、車牌和地址這類機敏資料，我們會再加密一層才存進資料庫。',
    },
    portability: {
      heading: '支出、進帳和結算，隨時能帶走',
      body: '我們不會把你們綁在這裡。你待過的每段章節裡的支出、進帳和結算，都能匯出成 CSV 帶走，離開帳本之後也可以。',
    },
    backup: {
      heading: '每一筆，都會好好留著',
      body: '只要帳號還在，你們記下的每一筆都會留在這裡。',
    },
    onboarding: {
      line1: '資料只屬於你們倆',
      line2: '支出、進帳和結算隨時能帶走',
      line3: '每一筆，都會好好留著',
    },
    bilateral: {
      inviter: {
        heading: '在邀請對方之前',
        subtitle: '讀一下我們對你們倆的承諾。如果你願意，再把連結傳出去。',
        cta: '這是我希望的',
      },
      invitee: {
        heading: '{name} 已經承諾了這些',
        subtitle: '你呢？想不想一起？',
        cta: '我也是',
        confirming: '正在加入…',
      },
    },
  },

  onboarding: {
    heading: 'Futari 的五個想法',
    skip: '直接開始使用',
    next: '繼續',
    start: '開始記第一筆',
    progress: '第 {current} 張，共 {total} 張',
    paydayMark: '05 / 月',
    cards: [
      {
        eyebrow: '想法',
        quote: ['Futari 不會問', '誰花得比較多。'],
        subtitle: '我們只記下「發生了什麼」。誰先掏錢，是當下方便而已。',
      },
      {
        eyebrow: '一起',
        quote: ['進到 Futari 的，', '就是我們*共同的*。'],
        subtitle: '這不是一本分帳簿。它是兩個人共有的家計簿 — 一筆進來，兩個人都看得到。',
      },
      {
        eyebrow: '儀式',
        quote: ['薪水進來的那天，', '是兩個人一起', '感受的時刻。'],
        subtitle: '所以定期收入會在那一天出現一張卡 — 提醒我們、被一起確認。',
      },
      {
        eyebrow: '守護',
        quote: ['保險不是費用 —', '是和對方一起', '守護的承諾。'],
        subtitle: '所以它放在「愛物」，不在支出裡。每一期繳費，都是再講一次這個承諾。',
      },
      {
        eyebrow: '開始',
        quote: ['準備好了嗎？', '就從第一筆', '慢慢開始。'],
        subtitle: '不用等到完美的時刻 — 帳本會陪著你們一起長出來。',
      },
    ],
  },

  setup: {
    name: {
      heading: '幫你們的家計簿取個名字',
      subtitle: '之後可以隨時改。簡短一點比較好記。',
      suggestions: ['我們倆', '○○家', '日日', 'Home', '一起'],
      next: '下一步',
      required: '請輸入名稱',
      failed: '發生錯誤',
      outingReason: '先建好你們的帳本，出遊會記在裡面。',
    },
    invite: {
      heading: '帳本準備好了，讓對方也進來',
      subtitle: '對方加入後，就能一起記「{name}」。',
      qrHint: '對方就在旁邊的話，直接掃這個',
      qrReveal: '顯示 QR Code',
      qrHide: '收起來',
      qrAlt: '加入帳本的 QR Code',
      linkHint: '不在旁邊的話，把連結傳過去',
      copy: '複製',
      share: '分享連結',
      skip: '稍後再邀請 →',
      skipToOuting: '先去開出遊 →',
      outingHint: '對方之後隨時可以加入，出遊可以先開。',
      copied: '已複製連結',
      shareFailed: '分享失敗',
      creating: '建立中…',
    },
  },

  support: {
    buttonText: '請喝杯咖啡',
    frameTitle: 'Ko-fi 支持小視窗',
  },

  androidTesterInvite: {
    title: '邀請用 Android 的伴侶或朋友下載',
    hint: '分享 Google Play 的連結，對方點開就能安裝',
    shareTitle: 'Futari 的 Android App',
    shareText: 'Futari 的 Android App 已在 Google Play 上架，用 Android 的你也能一起記帳。',
    copied: '連結已複製',
  },

  appFeedback: {
    feedbackTitle: '意見回饋與許願',
    rateAppStore: '到 App Store 評分',
    ratePlay: '到 Google Play 評分',
    copy: '複製',
    noMailHint: '尚未設定郵件 App。請複製這個地址，再自行寄出。',
  },

  currencyPage: {
    title: '貨幣',
    back: '返回',
    pageHeading: '兩人之間的一把尺',
    pageSubtitle: '主體幣別是這本帳本的母語。',
    base: {
      sectionTitle: '主體幣別',
      sectionHint: '這本帳本的母語。所有結算與顯示，都以它為基準。',
      locked: {
        heading: '這個章節已經開始記錄了',
        body: '當前章節已經有紀錄，主體幣別在章節中固定不變——這樣以前寫下的金額，就一直站得住。',
        bodyNext: '想換主體幣別的話，可以等開始下一個章節時重新選。',
      },
    },
    tripsHint: {
      heading: '心理匯率搬家了',
      body: '出國的時候用得到的幣別與匯率，現在跟著旅行一起設定——每一趟自己一把尺，不會互相影響。',
      linkLabel: '看看旅行',
    },
    errors: {
      baseChangeFailed: '無法切換主體幣別',
    },
  },

  assetSheet: {
    titleNew: '新增愛物',
    titleEdit: '編輯{type}',
    typeFallback: '愛物',
    saveChanges: '儲存變更',
    deleteConfirm: {
      confirmLabel: '刪除',
      description: '之前記下的支出會留在帳本裡，不會跟著一起刪掉。',
      unnamed: '這個愛物',
      item: { title: '「{name}」要從愛物移除嗎？' },
      lifeEntity: { title: '要把「{name}」從愛物收起來嗎？' },
    },
    menu: {
      ariaLabel: '更多操作',
    },
    type: {
      label: '類型',
      car: '車',
      child: '孩子',
      pet: '寵物',
      plant: '植物',
      house: '房子',
      insurance: '保險',
      item: '物品',
      more: '更多',
    },
    name: {
      label: '名稱',
      placeholderCar: '例：我的車',
      placeholderChild: '例：小明',
      placeholderPet: '例：米嚕',
      placeholderPlant: '例：陽台上的植物們',
      placeholderHouse: '例：我們家',
      placeholderInsurance: '例：南山醫療終身險',
    },
    notes: {
      label: '備註',
      placeholder: '自由填寫，例：上次健檢心跳偏快、保單折扣到 2027 等',
    },
    car: {
      color: '顏色',
      colorNoneAriaLabel: '不指定顏色',
      colorNames: {
        white: '白色',
        black: '黑色',
        silver: '銀色',
        dark_gray: '深灰色',
        dark_red: '深紅色',
        dark_blue: '深藍色',
        brown: '棕色',
        champagne: '香檳金',
      },
      plate: '車牌',
      plateRequired: '車牌（必填）',
      platePlaceholder: '例：ABC-1234',
      year: '年份',
      yearPlaceholder: '例：2019',
      brand: '品牌',
      brandPlaceholder: '例：Toyota',
      model: '型號',
      modelPlaceholder: '例：Altis',
      purchasedAt: '購買日期（選填）',
      pickDate: '選擇日期',
      purchasePrice: '買入價格（選填）',
      initialOdometer: '目前里程（選填）',
      initialOdometerPlaceholder: '例：50000',
      fuelType: '油種',
      fuelTypeDiesel: '柴油',
      primaryUser: '主要使用人',
      primaryUserFormerHint: '原本的主要使用人已離開這本帳本，可以重新選擇。',
    },
    child: {
      nickname: '小名',
      nicknamePlaceholder: '元寶',
      fullName: '全名',
      fullNamePlaceholder: '陳小白',
      gender: '性別',
      genderMale: '男孩',
      genderFemale: '女孩',
      birthday: '出生日期',
      sectionId: '身分證件',
      nationalId: '身分證號',
      nationalIdPlaceholder: 'A123456789',
      nhiNo: '健保卡號',
      nhiNoPlaceholder: '0000 0000 0000',
      encryptedHint: '已加密儲存，留空即不變更',
      pendingClearHint: '已標記清除（儲存後生效）',
      clear: '清除',
      cancelClear: '取消',
      bloodType: '血型',
      hospital: '出生醫院',
      hospitalPlaceholder: '臺大醫院',
      sectionBody: '身體紀錄（可之後補）',
      height: '身高',
      heightPlaceholder: '102',
      weight: '體重',
      weightPlaceholder: '16.4',
    },
    pet: {
      species: '種類',
      speciesCat: '貓',
      speciesDog: '狗',
      speciesRabbit: '兔',
      speciesBird: '鳥',
      speciesFish: '魚',
      speciesOther: '其他',
      breed: '品種 / 品名',
      breedPlaceholder: '美短',
      sex: '性別',
      sexMale: '男孩',
      sexFemale: '女孩',
      sexUnknown: '不明',
      birthDate: '出生日',
      adoptedDate: '到家日',
      purchaseCost: '領養金額',
      purchaseCostPlaceholder: '12000',
      weight: '體重',
      weightPlaceholder: '4.2',
      sectionHealth: '健康 / 證件',
      chipNo: '晶片號',
      chipNoPlaceholder: '900141001234567',
      vet: '獸醫院',
      vetPlaceholder: '永和動物醫院',
    },
    plant: {
      species: '種類',
      speciesPlaceholder: '例：龜背芋',
      location: '位置',
      locationPlaceholder: '北向陽台',
      sproutedAt: '入手日',
      cost: '入手金額',
      costPlaceholder: '1850',
      sectionCare: '照顧週期',
      waterEvery: '多久澆一次水',
      waterEverySuffix: '天',
    },
    house: {
      address: '地址',
      addressPlaceholder: '例：台北市大安區某路1號',
      purchasedAt: '購買日期',
      pickDate: '選擇日期',
      purchasePrice: '買入金額',
      purchasePricePlaceholder: '例：15000000',
    },
    insurance: {
      kind: '險種',
      kindMedical: '醫療',
      kindLife: '壽險',
      kindAccident: '意外',
      kindCancer: '癌症',
      kindIllness: '重大傷病',
      kindCar: '汽車',
      kindSavings: '儲蓄',
      insured: '被保人',
      insuredPlaceholder: '小元',
      insuredFreeform: '自行輸入',
      policyHolder: '要保人',
      policyHolderFormerHint: '原本的要保人已離開這本帳本，請重新選擇。',
      insuredFormerHint: '原本的被保人已離開這本帳本，請重新選擇。',
      insurer: '保險公司',
      insurerPlaceholder: '南山人壽',
      policyNo: '保單號',
      policyNoPlaceholder: 'NSL-2022-0814-001',
      sectionPremium: '保費與保額',
      annualPremium: '年繳保費',
      annualPremiumPlaceholder: '24960',
      currency: '幣別',
      sumInsured: '保額',
      sumInsuredPlaceholder: '3000000',
      expectedMaturityAmount: '預估滿期金',
      expectedMaturityAmountPlaceholder: '600000',
      accountValue: '目前帳戶價值',
      accountValuePlaceholder: '520000',
      payCycle: '繳費週期',
      payCycleAnnual: '年繳',
      payCycleSemi: '半年',
      payCycleQuarterly: '季繳',
      payCycleMonthly: '月繳',
      sectionContract: '合約期間',
      startsAt: '保單起',
      endsAt: '保單迄',
      termYears: '年期',
      termYearsPlaceholder: '20',
      termYearsSuffix: '年',
      sectionLinkedVehicle: '關聯車輛（選填）',
      linkedVehicle: '關聯車輛',
      noLink: '不關聯',
    },
  },

  assetTemplate: {
    namePlaceholder: '例：相機、單車、紀念物',
    detailSection: '基本資料',
  },

  assetDetail: {
    backAriaLabel: '返回',
    editAriaLabel: '編輯',
    switcherAriaLabel: '切換愛物',
    siblingRailAriaLabel: '其他愛物',
    switcher: {
      emptyGroup: '（無）',
      currentLabel: '目前',
      carGroup: '車輛',
    },
    notesSection: '備註',
    recentExpenses: '近期支出',
    timelineEntries: { one: '時間軸 · {count} 筆', other: '時間軸 · {count} 筆' },
    addOtherExpense: '其他支出',
    refuel: '加油',
    relatedInsurance: '相關保險',
    linkedVehicleSection: '關聯車輛',
    emptyCarLine1: '還沒有為這台車記下任何支出。',
    emptyCarLine2: '戳右下角 + 開始',
    emptyDefaultLine1: '還沒有記下任何支出。',
    emptyDefaultLine2: '戳右下角 + 開始',
    typeLabels: {
      car: '車',
      house: '房',
      child: '孩子',
      pet: '寵物',
      plant: '植物',
      insurance: '保險',
      item: '物品',
    },
    age: {
      label: '年齡',
      yearsSuffix: '歲',
      monthsSuffix: '個月',
    },
    money: {
      thisMonth: '本月',
      thisChapter: '這個章節',
    },
    hint: {
      title: '✦ 可以記什麼？',
      cta: '記第一筆 →',
      itemsPet: '飼料 · 看診 · 洗澡美容 · 玩具 · 年度疫苗',
      itemsChild: '尿布奶粉 · 看診 · 課後安親 · 玩具 · 學費',
      itemsPlant: '介質 · 盆器 · 肥料 · 買新苗 · 防蟲',
      itemsHouse: '房貸 · 水電 · 管理費 · 維修 · 裝潢 · 清潔',
      itemsCar: '加油 · 停車 · 定期保養 · 保險 · 過路費',
      itemsItem: '保養 · 耗材 · 維修 · 配件',
    },
    reveal: {
      show: '顯示',
      hide: '隱藏',
      loading: '…',
      error: '無法顯示',
    },
    car: {
      avgEcon: '平均油耗',
      avgEconNoLog: '加第一筆油看油耗',
      avgEconNeedMore: '需要至少 2 次加油記錄',
      avgEconStale: '近 6 個月沒有加油記錄',
      avgEconRecent: '近 6 個月',
      plate: '車牌',
      plateSection: '車輛資訊',
    },
    fuelLog: {
      titleNew: '加油記錄',
      titleEdit: '編輯加油記錄',
      closeAriaLabel: '關閉',
      econLabel: '本次油耗',
      firstRefuelHint: '第一次加油 · 之後才能算油耗',
      autoCalcHint: '輸入里程與油量自動計算',
      liters: '油量',
      litersUnit: '公升',
      odometer: '加油里程',
      lastOdometer: '上次 {km} km',
      cost: '金額',
      date: '日期',
      pickDate: '選擇日期',
      splitLabel: '分攤方式',
      submit: '記下這筆',
      deleteTitle: '刪除這筆加油記錄？',
      deleteDescription: '刪除後無法復原，但其他支出紀錄不受影響。',
    },
    child: {
      sectionId: '身分證件',
      sectionBody: '身體紀錄',
      bornDate: '出生日',
      nationalId: '身分證號',
      nhiNo: '健保卡號',
      bornHospital: '出生醫院',
      bloodType: '血型',
      bloodTypeValue: '{type} 型',
      height: '身高',
      weight: '體重',
      fullName: '全名',
      revealShow: '顯示',
      revealHide: '隱藏',
      revealLoading: '…',
      revealError: '無法顯示',
      genderMale: '男',
      genderFemale: '女',
    },
    pet: {
      sectionAtHome: '來到家裡',
      sectionHealth: '健康 / 證件',
      birthDate: '出生日',
      adoptedDate: '到家日',
      purchaseCost: '領養金額',
      weight: '目前體重',
      chipNo: '晶片號',
      vet: '獸醫院',
      sexMale: '男孩',
      sexFemale: '女孩',
      sexUnknown: '不明',
    },
    plant: {
      sectionRecord: '植物紀錄',
      sproutedAt: '入手日',
      cost: '入手金額',
      location: '位置',
      waterEvery: '澆水週期',
      waterEveryValue: { one: '每 {n} 天', other: '每 {n} 天' },
      companionDays: '陪伴天數',
      daysSuffix: '天',
      sproutedSuffix: ' 入手',
      waterEveryFooter: { one: ' · 每 {n} 天澆水', other: ' · 每 {n} 天澆水' },
    },
    house: {
      sectionInfo: '房子資訊',
      address: '地址',
      purchasedAt: '購買日期',
      purchasePrice: '買入金額',
      livingDays: '入住天數',
      daysSuffix: '天',
      livingSuffix: ' 入住',
    },
    insurance: {
      sectionContract: '合約資訊',
      sectionMaturity: '到期資訊',
      kind: '險種',
      insured: '被保人',
      insurer: '保險公司',
      policyNo: '保單號',
      payCycle: '繳費週期',
      expectedMaturity: '預估滿期金',
      accountValue: '目前帳戶價值',
      startsAt: '保單起',
      endsAt: '保單迄',
      termYearsParen: '（{n} 年期）',
      termYearsLine: '共 {n} 年期',
      expired: '已到期',
      coverageRemaining: '保障剩餘',
      yearSuffix: '年',
      daysSuffix: '天',
      annualPremiumLabel: '年繳保費',
      annualPremiumPrefix: '年繳 {amount}',
      contractProgress: '合約進度',
      yearsLeft: '還剩 {years} 年',
      matured: '已滿期',
      termAndSumLine: '{n} 年期 · 保額 {sum}',
      kindLabels: {
        medical: '醫療',
        life: '壽險',
        accident: '意外',
        cancer: '癌症',
        illness: '重大傷病',
        car: '汽車',
        savings: '儲蓄',
      },
      payCycleLabels: {
        annual: '年繳',
        semi: '半年繳',
        quarterly: '季繳',
        monthly: '月繳',
      },
    },
    savings: {
      sectionPremium: '繳費紀錄',
      sectionReturn: '拿回紀錄',
      addReturn: '記滿期金',
      paymentEmpty: '還沒記過這份保單的保費 · 戳右下角 +',
      returnEmptyBefore: '滿期日還沒到 · 請耐心',
      returnEmptyAwaiting: '滿期日已到 · 滿期金到帳了嗎？',
      heroNotStartedWithDate: '這筆每年放進去的，{date} 會回來',
      heroNotStarted: '這筆每年放進去的，未來會回來',
      heroPartialWithYears: '已拿回 {pct}% · 距滿期還有 {years} 年',
      heroPartial: '已拿回 {pct}%',
      heroMatured: '滿期了 · 共拿回 {total}',
      heroAwaitingMaturity: '滿期日已到 · 等候滿期金到帳',
      heroNotYetActive: '保單將於 {date} 生效',
      heroLabelIn: '入',
      heroLabelOut: '出',
      heroPaymentLabel: '累計繳',
      heroReturnLabel: '已拿回',
      heroExpectedTag: '估',
      heroNoExpectedBar: '已拿回 {received} · 預估金額未設定',
      heroNoExpectedCta: '設定預估金額',
      heroBreakdownPrefix: '含',
      crossCurrencyNote: '這張保單以 {policy} 計，帳本以 {base} 計。兩邊分開列出，不換算，也不比較進度。',
      maturingSoonTitle: '{date} 即將到期',
      maturingSoonSubtitle: '別忘了滿期金到帳要記',
      maturingSoonCta: '記滿期金 →',
      maturedAwaitingTitle: '滿期日已到 · {date}',
      maturedAwaitingStatus: '待入帳',
      maturedAwaitingCta: '我已經收到滿期金了 →',
      maturedAwaitingPremiumNote: { one: '累計繳 {total} 已記入 {count} 筆', other: '累計繳 {total} 已記入 {count} 筆' },
      accountValueLabel: '目前帳戶價值',
      accountValueEditCta: '更新',
      recurringSectionTitle: '定期進帳',
      recurringEmptyHint: '分紅或生存金每年都會回來，設成定期進帳就不必再記',
      recurringAddCta: '建立定期進帳',
      recurringRuleSummary: '每月 {day} 號 · {interval}',
      recurringRuleNextDate: '下次 {date}',
      recurringRulePaused: '已暫停',
      recurringManageCta: '查看',
    },
  },

  recurringExpense: {
    title: '定期支出',
    back: '返回',
    empty: {
      hint: '還沒設定定期支出',
      cta: '新增第一個',
    },
    rule: {
      pausedHint: '已暫停',
      pausedAssetDeletedHint: '已暫停（關聯愛物已刪除）',
      intervalEveryMonth: '每月',
      intervalEveryQuarter: '每季',
      intervalEveryHalfYear: '每半年',
      intervalEveryYear: '每年',
      intervalEveryNMonths: { one: '每 {n} 個月', other: '每 {n} 個月' },
      dayLabel: '{day} 號',
      nextDate: '下次 {date}',
    },
    pending: {
      sectionLabel: '這幾筆等你看看',
      primaryAction: '就這樣',
      editAction: '改一下',
      skipAction: '跳過',
      skipConfirm: '跳過 {date} 的 {description}？',
      expandAll: '展開全部（還有 {n} 筆）',
      collapse: '收合',
      payerLine: '{payer}・{splitType}',
    },
    sheet: {
      titleNew: '新增定期支出',
      titleEdit: '編輯定期支出',
      amountLabel: '固定金額',
      payerPrompt: '誰付的？',
      splitTypeLabel: '分攤方式',
      categoryLabel: '類別',
      intervalLabel: '週期',
      dayOfMonthLabel: '每月幾號',
      dayOfMonthFallbackHint: '沒有 {day} 號的月份，會在月底那天記下。',
      dayAriaLabel: '{day} 號',
      dayFallbackTitle: '沒有這個號數的月份，會在月底那天記下',
      descriptionLabel: '描述',
      descriptionPlaceholder: '例：房租、訂閱',
      startsOnLabel: '開始日期',
      endsOnLabel: '結束日期（選填）',
      assetLabel: '關聯愛物（選填）',
      assetNone: '無',
      pauseAction: '暫停',
      resumeAction: '恢復',
      deleteRuleAction: '刪除規則',
      deleteConfirmTitle: '刪除這個定期規則？',
      deleteConfirmDescription: '還沒處理的待確認卡片會一起移除，已經記下的紀錄會留著。此動作無法復原。',
      editEffectHint: '改動從下一期開始套用。已經出現的待確認卡片，金額、日期與分攤維持原樣。',
      paidByFormerHint: '原本的付款人已離開這本帳本，請重新選擇。',
      paidByFormerSoloHint: '原本的付款人已離開這本帳本，儲存後會改記在你名下。',
      deleteConfirmDescriptionCount: '會一起移除 {count} 張待確認卡片，已經記下的紀錄會留著。此動作無法復原。',
      deleteConfirmDescriptionNone: '已經記下的紀錄會留著。此動作無法復原。',
      nextDatesPreview: '接下來：{dates}',
      nextDatesSeparator: '、',
      savedToast: '已儲存',
      savedToastNext: '已儲存，下次在 {date}',
    },
    errors: {
      amountRequired: '請輸入金額',
      descriptionRequired: '請輸入描述',
      saveFailed: '儲存失敗',
      operationFailed: '操作失敗',
      deleteFailed: '刪除失敗',
    },
    raceMessage: '對方剛剛確認了這筆',
  },

  comingSoon: {
    title: '{feature} 即將推出',
    subtitle: '先回首頁記一筆吧。',
    backToHome: '回首頁',
    features: {
      list: '紀錄',
      fallback: '此功能',
    },
  },

  invite: {
    errorTitle: '無法加入帳本',
    backToHome: '回到首頁',
    joiningGroupLabel: '加入「{group}」',
    fallbackInviter: '對方',
    soloLedgerNotice: '接受後，你目前的單人帳本會成為一段過去的紀錄，之後仍可在「過去時光」回顧。',
    errors: {
      invalidOrExpired: '邀請連結無效或已過期',
      alreadyUsed: '邀請連結已被使用',
      revoked: '邀請連結已失效',
      expired: '邀請連結已過期',
      groupNotFound: '找不到群組',
      groupFull: '此帳本已有兩位成員',
      alreadyMember: '你已經是此帳本的成員',
      alreadyInDuo: '你已經和 {partner} 共用一本帳本，要先離開才能加入新的。',
      inviterNotMember: '發出這份邀請的人已經不在這本帳本裡，連結不再有效。',
      activeTrip: '你的帳本目前有進行中的旅行，請先到「旅行」把它標記為結束，再接受邀請。',
      unknown: '無法加入帳本',
    },
    meta: {
      title: '有人邀請你一起記帳 · Futari',
      description: '兩個人的共同帳本。點開連結，登入後就能加入。',
      ogDescription: '兩個人的共同帳本。點開連結，登入後就能加入。',
    },
  },

  offlineBanner: {
    text: '離線中・顯示最近一次連線的資料',
    textNoCache: '離線中・恢復連線後會自動更新',
  },

  offlinePage: {
    title: '這裡需要連線才看得到',
    subtitle: '先看看下面這些已經存著的吧。',
    linkDashboard: '回首頁',
    linkRecords: '紀錄',
    linkAssets: '愛物',
    footer: '等連線回來會自動更新',
    metadataTitle: '離線中 · Futari',
  },

  notFoundPage: {
    metadataTitle: '找不到這一頁',
    title: '這一頁不在這裡',
    body: '可能是網址打錯了，或這頁已經搬走。',
    linkLedger: '回到帳本',
    linkHome: '回首頁',
  },

  nativeOfflinePage: {
    documentTitle: '離線中 · Futari',
    title: '現在連不上網路',
    body: '連上 Wi-Fi 或行動網路之後，這裡會自己回到你們的帳本。',
    retry: '再試一次',
    /** Shown while the page is probing for the network (#1672). */
    status: '正在重新連線…',
    /** Shown after automatic returns stopped; only the manual button is left. */
    stalled: '還是連不上，等網路穩定一點再按「再試一次」',
    /** Android shell only, and only when the build flag is on (case 9 of #1672). */
    offlineBrowsingHint: '下次連上網路後，可以到「設定 › 離線瀏覽」打開，沒網路時也能看最近的紀錄',
  },

  termsPage: {
    heading: '服務條款',
    lastUpdated: '最後更新：2026 年 11 月 3 日',
    intro: '使用 Futari（以下簡稱「本服務」）即表示您同意以下條款。請在使用前詳閱。',
    bullets: [
      '本服務提供雙人共用記帳功能，包含交易紀錄、結算與共同財物管理。所有結算結果僅供使用者自行參考，本服務不對其正確性負責。',
      '您的資料屬於您。本服務僅為顯示與計算目的使用您輸入的資料，不會出售或對外分享您的個人資料。',
      '請勿將身分證字號、信用卡號等高度敏感的資訊記錄在交易說明、備註等一般欄位，這些欄位不另外加密。孩子的身分證字號、健保卡號等資料，請填在愛物「孩子」的專用欄位，這些欄位在寫入資料庫前會另外加密（詳見隱私權政策「資料儲存」）。本服務的設計目的是記帳，不是機密文件保存。',
      '使用 Google 或 Apple 登入，即表示您同意該服務將您的基本帳號資訊提供給本服務，作為帳號識別之用：Google 提供姓名、頭像與 Email；Apple 提供您選擇分享的姓名與 Email。',
      '您可隨時透過設定頁登出或刪除帳號。提出刪除後有 14 天緩衝期，期間可以取消；期滿後，您一個人時記下的紀錄會刪除（對方曾經看得到的部分除外）；與伴侶共用的帳本會留給對方，曾經共用、對方已經離開的那段時光也會留給對方回看，您和對方共同記下的紀錄不會一起移除。詳見隱私權政策的「資料保留期限」。',
      '本服務保留因維護、安全或系統需求暫停或調整服務的權利，並將在可能的情況下提前告知。',
      '本服務條款適用中華民國法律，如有爭議以臺灣臺北地方法院為第一審管轄法院。',
    ],
    outro: '如有任何疑問，',
    contactLinkLabel: '歡迎到 GitHub 開 Issue 告訴我們',
    periodMark: '。',
    backHome: '← 回首頁',
    privacyLink: '隱私權政策',
  },

  privacyPage: {
    heading: '隱私權政策',
    lastUpdated: '最後更新：2026 年 11 月 3 日',
    intro: '本頁說明 Futari 如何蒐集、使用與保護您的個人資料。',
    sectionCollectTitle: '蒐集的資料',
    sectionCollectItems: [
      'Google 或 Apple 登入提供的基本帳號資訊：Google 提供姓名、頭像、Email 地址；Apple 提供您選擇分享的姓名與 Email 地址。',
      '您手動輸入的記帳資料，包含交易紀錄、結算紀錄、分攤偏好、共同財物資訊等。',
      '邀請連結與接受時間（用於連結雙方帳號）。',
      '操作行為與錯誤資訊（用於改善服務品質，詳見第三方服務說明）。',
    ],
    sectionPurposeTitle: '資料用途',
    sectionPurposeItems: [
      '顯示您與伴侶共用的記帳介面並計算雙方餘額。',
      '提供定期收支、月度回顧等功能所需的計算。',
      '偵測並修復服務錯誤（透過 Sentry 錯誤追蹤）。',
      '分析功能使用情況以改善產品體驗（透過 PostHog，不含個人識別資訊）。',
    ],
    sectionStorageTitle: '資料儲存',
    sectionStorageBody: '資料儲存於 Supabase 託管的伺服器，以加密連線傳輸，並以存取控制保護。以下欄位在寫入資料庫前會先以 AES-256-GCM 加密：孩子的本名、身分證字號、健保卡號、車牌號碼、房屋地址，以及電子發票載具的驗證碼。這些欄位以外的記帳內容——交易說明、金額、分類、結算備註等——以明文儲存。加密與解密都在本服務的伺服器端進行，金鑰由我們保管；這是儲存時加密，不是端對端加密。另外，我們每天為資料庫製作一份備份，上傳前先加密，存放在 Google Drive，最多保留約 60 天；解密用的金鑰另外離線保管，不和備份放在一起。',
    sectionRetentionTitle: '資料保留期限',
    sectionRetentionBody: '您的帳號資料在帳號存續期間持續保存。您刪除的交易紀錄會保留軟刪除標記約 1 年，之後由系統自動清除。在設定頁提出刪除帳號後，有 14 天的緩衝期（日曆天，不是工作天），期間隨時可以取消；期滿由系統自動執行。執行時會發生什麼，取決於這本帳本是您一個人的，還是和伴侶共用的：',
    sectionRetentionItems: [
      '一個人的帳本：您一個人時記下的交易、結算、定期收支規則、愛物與旅行紀錄會刪除（對方曾經看得到的愛物、定期規則和旅行名稱，會留給對方回看），您的個人資料（姓名、頭像、Email）也一併刪除。如果這本帳本曾經兩人共用、對方已經離開，你們共同那段時光的紀錄會留給對方回看，您的名字會顯示為「已離開的夥伴」；等對方也刪除帳號，那段紀錄才會一起刪除。',
      '兩人共用的帳本：帳本會留給對方。你們一起記下的交易、結算、愛物紀錄與月回顧留言會留在對方的帳本裡，我們不會單方面替您刪掉——那些紀錄同時也是對方的。您的登入身分會刪除（Google／Apple 帳號連結、Email、頭像、推播裝置），您的名字在對方的帳本裡會顯示為「已離開的夥伴」。你先前離開過的帳本也一樣：你在那段時光記下的紀錄會留在對方的帳本。',
      '如果您希望共用帳本裡的內容也一併移除，請在刪除帳號前與伴侶談過，或先寫信告訴我們。',
      '已刪除的資料（包括刪除帳號時移除的內容），在刪除前就做好的加密備份裡最多還會留存約 60 天，之後隨舊備份清除而消失。這段期間我們不會用備份把它們找回來；只有在整個服務需要從備份還原時才會用到備份，而那時我們會重新套用這些刪除。',
    ],
    sectionThirdPartyTitle: '第三方服務',
    sectionThirdPartyItems: [
      'Google（OAuth 登入）',
      'Apple（OAuth 登入）',
      'Supabase（後端、資料庫、即時同步）',
      'Vercel（網站託管）',
      'Sentry（錯誤追蹤，收集匿名錯誤堆疊，不含個人識別資訊）',
      'PostHog（產品分析，收集匿名操作事件，不含個人識別資訊）',
      'Google Analytics 4（流量來源分析，IP 匿名化，不啟用跨站個人化）',
      'Google Drive（存放加密的資料庫備份）',
      'Apple 推播通知服務、Google Firebase 雲端通訊（推播通知，只收到裝置的推播識別碼與固定的通知文字，不含帳本內容）',
    ],
    sectionRightsTitle: '您的權利',
    sectionRightsBody: '您可隨時透過設定頁登出或刪除帳號。如需匯出或查詢您的個人資料，',
    outro: '本政策若有變更，將在本頁更新並修改日期。如有任何疑問，',
    contactLinkLabel: '歡迎到 GitHub 開 Issue 告訴我們',
    contactEmailPrefix: '，或寄信到 ',
    contactEmailSuffix: '。',
    periodMark: '。',
    backHome: '← 回首頁',
    termsLink: '服務條款',
  },

  monthlyReview: {
    index: {
      title: '月回顧',
      emptyHeading: '還沒有月回顧',
      emptyBody: '記滿一個月後，那個月的回顧會出現在這裡。',
    },
    pageTitle: '{year} 年 {month} 月．我們的記帳回顧',
    backAriaLabel: '返回',
    closeAriaLabel: '關閉',
    bannerHeading: '你們在 {month} 月寫下：',
    bannerHeadingNoMessage: '上個月的回顧整理好了',
    bannerCta: '→ 一起看看 {month} 月',
    bannerHeadingSolo: '你在 {month} 月寫下：',
    bannerHeadingSoloNoMessage: '上個月的回顧整理好了',
    bannerCtaSolo: '→ 看看 {month} 月',
    pastMessagesTitle: '上個月寫給這個月的話',
    pastMessageAuthorFallback: '對方',
    editorTitle: '給下個月的我們',
    editorTitleSolo: '給下個月的我',
    editorPlaceholder: '寫一句話給下個月的你們',
    editorCounter: '{n}/{max}',
    lockedFooter: '已於 {date} 鎖定',
    savingFooter: '儲存中…',
    savedFooter: '已儲存',
    errorFooter: '儲存失敗：{message}',
    card1Title: '最常一起花的類別',
    card1Body: '這個月你們最常一起花在 {category}，共 {amount}',
    card1BodySolo: '這個月你最常花在 {category}，共 {amount}',
    card2Title: '本月最大筆',
    card2Body: '最大一筆：{name} 付的「{description}」，{amount}',
    card2BodyNoName: '最大一筆：「{description}」，{amount}',
    card3Title: '定期入帳事件',
    card3ExpenseTotal: '本月定期支出共 {amount}',
    card3IncomeTotal: '本月定期進帳共 {amount}',
    card4Title: '愛物進度',
    emptyCardBody: '這個月沒留下花費紀錄',
    emptyCardCta: '現在去補登 →',
    emptyRecurring: '本月沒有定期事件',
    emptyAssetBreakdown: '本月沒有為任何愛物花費',
    carouselIndicator: '{current} / {total}',
    carouselAriaLabel: '本月回顧卡片',
    incomeLabel: '進',
    expenseLabel: '支',
    snapshotNotReady: '這個月的回顧還在整理中，等一下再進來看看吧。',
    errors: {
      messageRequired: '請寫一句話',
      messageTooLong: '留言最長 200 字',
      saveFailed: '儲存失敗',
      locked: '這個月的留言已鎖定',
    },
  },

  quiz: {
    cardHeadingInvitation: '我們還不太認識彼此，來回答 3 題',
    cardHeadingSelfPendingPartnerDone: '對方答完了，輪你了',
    cardHeadingSelfPendingPartnerPending: '來回答 3 題，看看你們對錢的想像',
    cardHeadingSelfDonePartnerPending: '答完了，等 {partnerName} 一起揭曉',
    cardHeadingRevealed: '看看你們的理財組合',
    cardCtaStart: '→ 開始',
    cardCtaReveal: '→ 看揭曉',
    answerEyebrow: '了解彼此',
    answerProgress: '{current} / {total}',
    answerCta: '繼續',
    answerCtaFinal: '送出這 3 題',
    answerErrorChooseOne: '選一個吧，再繼續',
    answerBack: '返回回顧',
    waitingHeading: '答完了，等對方一起揭曉',
    waitingBody: '你的答案會先收著，等對方也答完了，我們會一起打開。',
    waitingBackToReview: '回到回顧頁',
    revealHeading: '你們的理財組合',
    revealedAtLine: '揭曉於 {date}',
    revealSameAnswer: '在這件事上你們同方向',
    revealFraming: '你們一個是日出、一個是月光。不同的時刻，照同一個家。沒有誰的答案比較對，記住對方在意的就好。',
    revealHeaderA: '你',
    revealHeaderB: '對方',
    soloHeading: '兩個人的問答',
    soloFallback: '這 3 題是兩個人一起答的。這個月的回顧，其他部分都在。',
    errorNotFound: '找不到這次的問答',
    errors: {
      submitFailed: '送出失敗，等一下再試',
      alreadyAnswered: '你已經答完了',
      alreadyRevealed: '這次問答已經揭曉，答案不能再改了',
      wrongGroup: '這次的問答不屬於這個帳本',
      solo: '這份問答是兩個人一起答的',
    },
    questions: {
      impulse: {
        prompt: '看到很想要、但不一定需要的東西，我通常…',
        choices: {
          a: '先放著兩天，看會不會冷下來',
          b: '喜歡就買，這種感覺不多',
          c: '等下次需要時再一起入手',
        },
      },
      risk: {
        prompt: '想到突然要用上一筆大錢，我的第一個感覺是…',
        choices: {
          a: '還好，我平常有備一份',
          b: '緊張，但會想辦法',
          c: '先別想，到時候再說',
        },
      },
      transparency: {
        prompt: '彼此的錢，我比較希望…',
        choices: {
          a: '大小事都知道，比較安心',
          b: '大筆的知道就好，小開銷不必報',
          c: '各自有空間，需要時再對',
        },
      },
      big_purchase: {
        prompt: '想買一個比較貴的東西，我會…',
        choices: {
          a: '先跟對方說，一起想想',
          b: '自己決定後再告訴對方',
          c: '看是什麼，分情況',
        },
      },
      future: {
        prompt: '想到 10 年後的我們，我腦中浮現的是…',
        choices: {
          a: '存到一個目標，安心慢慢過',
          b: '想去的地方都去過了',
          c: '一個我們都喜歡的家',
        },
      },
      recording_motive: {
        prompt: '我想記帳，比較像是…',
        choices: {
          a: '想知道日子怎麼過的',
          b: '想為以後存下一些什麼',
          c: '想跟對方有個共同的地方',
        },
      },
    },
  },

  inAppBrowser: {
    title: '請在外部瀏覽器開啟',
    description: '你目前在聊天軟體的內建瀏覽器裡。為了讓 Google 登入與離線功能正常運作，請改用 Safari 或 Chrome 開啟。',
    urlLabel: '網址',
    copy: '複製連結',
    copied: '已複製',
    openInSafari: '在 Safari 開啟',
    instructionGeneric: '複製上方網址，貼到 Safari 或 Chrome 開啟。',
    instructionIos: '點上方按鈕跳到 Safari，或複製網址後手動貼到 Safari。',
    instructionAndroid: '點右上角選單，選「在瀏覽器中開啟」，或複製網址貼到 Chrome。',
  },

  installGuide: {
    title: '加到主畫面',
    close: '關閉',
    intro: '把 Futari 加到主畫面後，會像一個 app 一樣全螢幕開啟，不會再看到網址列。',
    iosSafari: {
      step1: '點底部正中間的分享按鈕',
      step2Html: '往下捲動，找到「<strong>加入主畫面</strong>」',
      step3Html: '點右上角「<strong>加入</strong>」就完成了',
    },
    iosOther: {
      bodyHtml: '在 iOS 上只有 <strong>Safari</strong> 可以把網頁加到主畫面。請複製下方網址，貼到 Safari 開啟之後再回到這個教學。',
      copy: '複製',
      copied: '已複製',
    },
    android: {
      step1: '點右上角的選單',
      step2Html: '找「<strong>安裝應用程式</strong>」或「<strong>加到主畫面</strong>」',
      step3: '確認後，icon 會出現在你的主畫面',
    },
    desktop: {
      step1: '看網址列右側，會有一個小小的安裝按鈕',
      step2: '點下去，確認安裝',
      step3: 'Futari 會像一個獨立的 app 開啟',
    },
    fallbackHtml: '在你的瀏覽器選單裡找「<strong>加到主畫面</strong>」或「<strong>安裝應用程式</strong>」。不同瀏覽器位置不太一樣，但通常都在右上的選單裡。',
  },

  migrate: {
    backToHome: '← 回 Futari 首頁',
    upload: {
      prompt: '把 CSV 拖到這裡，或選擇檔案',
      button: '選擇 CSV',
      constraint: '檔案只會在你的瀏覽器解析，不會上傳。',
      parsing: '解析中⋯',
      error: '讀不懂這個檔案。確認是 CSV 後再試一次。',
      retry: '換一個檔案',
    },
    preview: {
      title: '看一下你的資料長什麼樣',
      sourceLabel: '來源 · {source}',
      encodingLabel: '編碼 · {encoding}',
      totalRowsLabel: { one: '{count} 筆紀錄', other: '{count} 筆紀錄' },
      expenseRowsLabel: { one: '約 {count} 筆支出', other: '約 {count} 筆支出' },
      dateRangeLabel: '{first} ~ {last}',
      topCategoriesLabel: '常出現的分類',
      empty: '這個檔案沒有可預覽的內容。',
    },
    cta: {
      button: '建立帳號，把這些搬進來',
      hint: '建立完帳號再把這份 CSV 匯入，原本記過的不用再記一次。',
      privacyNote: '預覽在你的瀏覽器裡跑，CSV 內容不會上傳。',
    },
    primaryCta: {
      localNote: 'CSV 在你的瀏覽器裡預覽，這一步不會上傳檔案。',
      localNoteScreenshot: '整理好的 CSV 交給 Futari 後，在瀏覽器裡預覽，這一步不會上傳檔案。',
      title: '不搬舊帳，也可以先記今天',
      body: '舊紀錄想搬再搬，登入後在設定裡隨時可以匯入。先記下今天這一筆，也是一個開頭。',
      button: '建立 Futari 帳號',
    },
    rollbackNote: '匯入後 24 小時內，可整批復原。',
    sources: {
      unknown: '其他',
    },
    differentiatorsHeading: '為什麼選 Futari',
    faqHeading: '常見問題',
    comparisonHeading: 'Futari vs {other}',
    comparisonText: {
      interfaceLanguage: '介面語言',
      fourLanguages: '中英日四語',
      notStated: '未說明',
      basicHalfSplit: '基本對半',
      updatesSlowed: '節奏放緩',
      paidUnlock: '需付費解鎖',
      paidPlanOnly: '限付費版',
      basicPlanLimited: '基本版有限制',
      manualCleanup: '需自行整理',
      requiresVip: '需 VIP',
      vipUnlock: 'VIP 解鎖',
      requiresSubscription: '需訂閱',
      manualBackup: '需手動備份',
      adsOrPaidPlan: '含廣告／付費版',
      mostlyEnglish: '以英文為主',
      advancedNeedsSubscription: '進階需訂閱',
      sharingSetupRequired: '需設定共享',
      premiumOnly: 'Premium 限定',
      someFeaturesPaid: '部分功能付費',
      viewOnly: '僅能查看',
      dependsOnVersion: '視版本',
      advancedSubscription: '進階訂閱',
      vipOnly: 'VIP 限定',
      dependsOnAccount: '視帳號',
      inAppPurchases: '含內購',
      subscriptionOnly: '訂閱限定',
      mostlyLocal: '本機為主',
      advancedPaid: '進階付費',
      partialExport: '部分匯出',
      iosOnly: 'iOS 限定',
      freePlanFourPerDay: '免費版每日 4 筆',
      conversionNeedsPro: '換算需 Pro',
      sharedLedgerSetupRequired: '需設共享帳本',
      adsOrMembership: '含廣告／會員',
      requiresMembership: '需會員',
      featSharedLedger: '雙人共同帳本',
      featSplitModes: '費用分攤模式',
      featMaintained: '持續維護更新',
      featMultiCurrency: '多幣別記帳',
      featRealtimeSync: '即時同步',
      featFree: '完全免費',
      featCsvImport: 'CSV 資料匯入',
      featCsvExport: 'CSV 資料匯出',
      featCloudSync: '雲端同步',
      featRealtimeCloudSync: '即時雲端同步',
      featDataExport: '資料匯出',
      featCrossPlatform: '跨平台',
      featDailyEntries: '每日記帳筆數',
      verdictSupported: '支援',
      verdictNone: '無',
      verdictMultipleModes: '多種模式',
      verdictBiweekly: '每兩週發版',
      verdictFreeBuiltIn: '免費內建',
      verdictNoNativeSupport: '無原生支援',
      verdictForever: '永久',
      verdictDirectUpload: '直接上傳',
      verdictDefaultMode: '預設模式',
      verdictInstant: '即時',
      verdictSingleUser: '單人設計',
      verdictSubscriptionModel: '訂閱制',
      verdictFree: '免費',
      verdictCanExport: '可匯出',
      verdictNoExport: '無匯出',
      verdictGroupSupport: '群組支援',
      verdictUnlimited: '不限',
      verdictBuiltInConversion: '內建換算',
      verdictSpreadsheetExport: '試算表匯出',
      verdictCsvExport: 'CSV：支出、進帳、結算',
      verdictPlatforms: 'iOS／Android／Web',
    },
    howToStepName: '步驟 {n}',
    trust: {
      heading: '為什麼可以放心搬過來',
      items: [
        {
          title: '只開放給你們倆',
          body: '帳本只對你們兩人的帳號開放。連線以 HTTPS 加密，機敏資料另外加密保存。',
        },
        {
          title: '隨時可以帶走',
          body: '不喜歡的話，支出、進帳和結算隨時能匯出 CSV，搬家不是綁約的起點。',
        },
        {
          title: '免費長期使用',
          body: '核心記帳永遠免費，不靠廣告或拍賣資料生活。',
        },
        {
          title: '匯錯了，可以整批復原',
          body: '匯入後 24 小時內，到「設定 → 從其他 app 匯入 → 匯入歷史」操作。限目前章節（伴侶加入或離開會開新章節）。',
        },
      ],
    },
    footerTrust: '只開放給你們倆 · 資料只屬於你們兩個',
    otherSources: {
      heading: '從其他工具搬過來',
      cta: '看搬遷指南',
      items: {
        honeydue: {
          name: 'Honeydue',
          description: '伴侶記帳 App，2024 年後更新放緩。',
        },
        spendee: {
          name: 'Spendee',
          description: '共享帳本要解鎖才用得到，匯出 CSV 帶過來。',
        },
        cwmoney: {
          name: 'CWMoney',
          description: '台灣常見的單人記帳工具，用模板轉成 CSV 即可。',
        },
        moneybook: {
          name: '麻布記帳',
          description: '台灣的自動同步記帳 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        andromoney: {
          name: 'AndroMoney',
          description: '老牌的單人記帳 App，匯出 CSV 帶過來。',
        },
        mobills: {
          name: 'Mobills',
          description: '國際個人理財 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        manebo: {
          name: 'Manebo',
          description: '日本開發的情侶記帳 App，匯出 CSV 帶過來。',
        },
        'simple-daily-money': {
          name: '簡單記帳',
          description: '台灣常用的個人記帳 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        'fortune-city': {
          name: '記帳城市',
          description: '把記帳變成蓋城市的遊戲，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        cashman: {
          name: 'CashMan',
          description: '老牌的台灣個人記帳 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        '1money': {
          name: '1Money',
          description: '介面簡潔的記帳 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        icost: {
          name: 'iCost',
          description: 'iOS 上人氣的記帳 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
        splitwise: {
          name: 'Splitwise',
          description: '分帳起家的老朋友，群組交易匯出試算表就能帶過來。',
        },
        suishouji: {
          name: '隨手記',
          description: '兩岸用戶眾多的記帳 App，截圖請 ChatGPT 整理成 CSV 帶過來。',
        },
      },
    },
    hub: {
      breadcrumbLabel: '搬家指南',
      heroKicker: '搬家不用從頭來過',
      heroTitle: '把記過的帳，一起搬到 Futari',
      heroSubtitle: '你現在用的記帳工具，這裡多半都有對應的搬遷指南。挑一個開始，幾分鐘就能把過去的紀錄帶過來。',
      heading: '你現在用哪一個？',
    },
    chatgptWorkflow: {
      heading: '沒有 CSV 匯出？用截圖換',
      toggleHint: '四個步驟，中間會用到 ChatGPT。',
      intro: '如果原本的 App 沒有 CSV 匯出，可以用截圖請 ChatGPT 幫你整理成 CSV，再上傳。免費版的 ChatGPT 就能做。',
      substeps: [
        '打開原本的記帳 App，把你想搬遷的交易截圖——往下捲動蓋過所有你要帶走的記錄。',
        '複製下方的提示詞，貼進 ChatGPT，再把截圖一張一張上傳。',
        'ChatGPT 會輸出一個 CSV 程式碼區塊——把全部內容複製，貼進記事本，存成 .csv 檔。',
        '把 .csv 上傳到下方的匯入工具，預覽無誤後建立帳號完成匯入。',
      ],
      promptLabel: '提示詞（點擊複製）',
      prompt: `請幫我把這些截圖裡的記帳資料整理成 CSV 格式。

要求：
- CSV 第一列為 header：date,category,amount,description,currency,kind
- date 用 YYYY-MM-DD；如果截圖只顯示月/日（例如 5/30），假設年份為當年
- amount 用正整數（不要負號、不要小數）；如果原本顯示為支出或紅字／負號，kind 填 "expense"；如果是收入或綠字，kind 填 "income"
- category 保留原始截圖上的分類文字（中文／英文都原樣）
- description 保留商家名或備註欄文字；如果沒有，留空白
- currency 用 ISO 4217 三位代碼（TWD／USD／JPY／CNY⋯）；如果截圖沒寫，預設 TWD
- 同一筆交易（相同日期＋金額＋描述）若在多張截圖重複出現，只保留一筆
- 輸出時，只在一個 \`\`\`csv 程式碼區塊內輸出 CSV 內容，前後不要加任何說明文字

確認後我會上傳截圖。`,
      copy: '複製提示詞',
      copied: '已複製',
      formatLabel: 'CSV 會長這樣',
      formatExample: `date,category,amount,description,currency,kind
2026-05-30,飲食,150,星巴克,TWD,expense
2026-05-30,薪水,50000,五月,TWD,income`,
      note: 'currency 不是 TWD 的會照原數字先匯入，換算可以在匯入後逐筆調整。提示詞已請 ChatGPT 把重複出現的同一筆（相同日期＋金額＋描述）只留一筆；匯入時 Futari 不會再去重，同一份檔案請只匯入一次。',
      settingsHint: '不急著現在弄也沒關係——登入後在設定裡一樣能匯入 CSV。',
    },
    pages: {
      honeydue: {
        heroKicker: 'HONEYDUE → FUTARI',
        heroTitle: '你的 Honeydue 資料，可以帶走',
        heroSubtitle: '從 Honeydue 搬遷到 Futari 只要三分鐘——上傳 CSV，這幾年的記帳完整保留。',
        intro: 'Honeydue 自 2024 年起已由原團隊轉手，更新節奏放緩、客服回覆變慢。如果你在找一個還在持續維護的雙人記帳工具，Futari 是從 Honeydue 搬過來的好選擇——免費、無廣告、只開放給你們倆。',
        differentiators: [
          {
            title: '仍在持續迭代',
            body: '每兩週都有新版本，bug 看得到、回饋有人讀。',
          },
          {
            title: '兩個人都看得到所有紀錄',
            body: '沒有「分開帳戶」的不對稱能見度，從一開始就為共同的家設計。',
          },
          {
            title: '免費，也沒有廣告',
            body: '從匯入到每天記帳都不收費，畫面裡沒有廣告，也不靠資料賺錢。',
          },
        ],
        stepsHeading: 'Honeydue 搬遷三步',
        step1: '在 Honeydue App → 設定 → 匯出資料，下載 CSV。',
        step2: '把 CSV 上傳到這裡預覽。Honeydue 的日期是月/日/年、負數是支出，正式匯入時 Futari 會照這個規則讀。',
        step3: '建立 Futari 帳號，匯入時選好預設付款人和分攤方式：Honeydue 的檔案沒有這兩項，整批統一指定，事後可以逐筆修改。',
        faq: [
          {
            question: 'Honeydue 的分類會對得上嗎？',
            answer: 'Food & Dining、Home、Transportation 這類常見的英文分類名稱，會自動歸到 Futari 的飲食、居住、交通；對不上的全部歸在「其他」一組，匯入前可以整組改選別的類別。',
          },
          {
            question: 'Honeydue 轉手了，搬過來要付費嗎？',
            answer: '不用。匯入不收費，核心記帳也是免費的，沒有需要另外解鎖的雙人功能。',
          },
          {
            question: 'Honeydue 的欄位都帶得進來嗎？',
            answer: '日期、名稱、分類、金額都會讀進來，負數記成支出、正數記成進帳。Account 欄不會保留：Futari 是一本共同帳本，不分帳戶。',
          },
          {
            question: 'Honeydue 的共同帳本功能，Futari 有嗎？',
            answer: '有。Futari 就是為兩個人設計的，所有記錄都在同一個帳本，可以各自查看與新增。',
          },
        ],
      },
      spendee: {
        heroKicker: 'SPENDEE → FUTARI',
        heroTitle: '你的 Spendee 資料，可以帶走',
        heroSubtitle: '從 Spendee 匯入記帳記錄到 Futari，上傳 CSV 預覽完整紀錄再決定要不要搬。',
        differentiators: [
          {
            title: '雙人是核心，不是付費才解鎖',
            body: '共享帳本不在訂閱牆後面，從第一天就免費共用。',
          },
          {
            title: '即時同步',
            body: '一個人記下，另一個人馬上看見，不用等對方刷新。',
          },
          {
            title: '沒有廣告，也沒有升級提示',
            body: '不靠廣告或拍賣資料生活，打開就是你們兩個人的帳。',
          },
        ],
        stepsHeading: 'Spendee 搬遷三步',
        step1: '在 Spendee → More → Export Data，下載 CSV。',
        step2: '把 CSV 上傳到這裡預覽，Type 欄會用來分出支出與進帳。',
        step3: '建立 Futari 帳號。類別對照那一步，Spendee 的分類會先自動歸到 Futari 的類別（例如 Food & Drinks 歸到飲食），對不上的歸在「其他」，可以整組改選。',
        formatHintLabel: 'Spendee CSV 的欄位長這樣',
        formatHintHeaders: 'Date,Wallet,Type,Category name,Amount,Currency,Note',
        formatHintNote: 'Type 欄位是「Expense / Income / Transfer」。Transfer（帳戶間轉帳）匯入時會被標記為錯誤——Futari 不存轉帳，請在預覽階段刪除這幾列。',
        faq: [
          {
            question: 'Spendee 的錢包和分類會一起帶過來嗎？',
            answer: '分類會對到 Futari 的類別，例如 Food & Drinks 對到飲食。錢包不會保留：Futari 是一本兩人共用的帳，不分錢包。',
          },
          {
            question: 'Spendee 的共享要解鎖，搬過來也要嗎？',
            answer: '不用。Spendee 的共享需要付費解鎖；Futari 兩個人共用一本帳是免費內建的，匯入也不收費。',
          },
          {
            question: 'Spendee 有多幣別的記錄，匯入後金額會怎樣？',
            answer: 'Currency 欄不是主幣別的列，會照原數字先匯入，換算可以在匯入後逐筆調整。Transfer（錢包間轉帳）會被標成失敗列，不會寫進帳本。',
          },
          {
            question: 'Spendee 的分攤功能，Futari 支援嗎？',
            answer: '支援。Futari 內建多種分攤方式：各付各、全由一方負擔、對半分、自訂比例。',
          },
        ],
      },
      cwmoney: {
        heroKicker: 'CWMONEY → FUTARI',
        heroTitle: '你的 CWMoney 資料，可以帶走',
        heroSubtitle: 'CWMoney 資料匯出匯入指南：用轉換模板把 Excel 整理成 CSV，再上傳到 Futari。',
        intro: 'CWMoney 是台灣的老牌記帳 App，這幾年同門陸續出現經典版、EX、存錢管家記帳通等多個版本並存；官方說明中心也有專頁處理「匯出的 CSV 打開是亂碼」的情況。下面的轉換模板，就是為了把這段路鋪平準備的。',
        differentiators: [
          {
            title: '雙人帳本是預設，不是方案',
            body: 'CWMoney 的共享帳本屬於訂閱方案、上限三人；Futari 從第一天就為兩個人設計，共用一本帳免費。',
          },
          {
            title: '帶得走，不亂碼',
            body: '匯出檔交給下方模板整理欄位，不用自己研究編碼設定；進了 Futari 之後想匯出，也是標準 UTF-8 CSV。',
          },
          {
            title: '紀錄不評判',
            body: '沒有評分、不打分數、不暗示誰花得太多。',
          },
        ],
        stepsHeading: 'CWMoney 搬遷三步',
        step1: '在 CWMoney 匯出 Excel／CSV 格式的記帳資料。',
        step2: '下載下方的轉換模板，把資料貼進去。',
        step3: '上傳轉換後的 CSV，預覽並建立帳號匯入。',
        templateDownloadLabel: '下載轉換模板',
        templateNote: '模板會把 CWMoney 的欄位對應到 Futari 支援的格式。',
        faq: [
          {
            question: '匯出的檔案打開是亂碼，正常嗎？',
            answer: '這是 CWMoney 匯出檔常見的編碼情況，官方說明中心也有專頁處理。不用自己修——把資料貼進下方轉換模板整理好再上傳就可以。',
          },
          {
            question: 'CWMoney 的分類會對得上嗎？',
            answer: 'CWMoney 裡的飲食、交通、居住、娛樂、醫療這幾類，會自動歸到 Futari 的同名類別；對不上的全部歸在「其他」一組，匯入前可以整組改選別的類別。',
          },
          {
            question: 'CWMoney 的共同帳本是付費功能，搬過來要付費嗎？',
            answer: '不用。Futari 的雙人帳本、分攤和即時同步都是免費內建，匯入也不收費。',
          },
          {
            question: 'CWMoney 的資產功能，Futari 有對應嗎？',
            answer: 'Futari 有「愛物」功能，可以記錄車、房子、保險等共同資產的相關支出。',
          },
        ],
      },
      moneybook: {
        heroKicker: 'MONEYBOOK → FUTARI',
        heroTitle: '你的麻布記帳資料，可以帶走',
        heroSubtitle: '從麻布記帳搬到 Futari：把交易畫面截圖，請 ChatGPT 整理成 CSV，上傳預覽後，和伴侶一起把這些記錄接著寫下去。',
        intro: '麻布記帳自 2026 年 4 月起改為全面收費：未訂閱的帳號無法再同步，也無法手動記帳；依官方公告，年費將於 2027 年起調整為 NT$1,499。如果你們正在重新考慮，想把這些年的記錄帶去一個核心功能免費的雙人帳本，這一頁是為此準備的。',
        differentiators: [
          {
            title: '核心記帳，一直免費',
            body: '不需要訂閱才能記下今天的支出；Futari 的雙人帳本、分攤與結算都在免費層。',
          },
          {
            title: '分攤算給你看',
            body: '誰付的、怎麼分、現在誰欠誰，餘額自動算清楚，不用自己在心裡記。',
          },
          {
            title: '不經手你們的網銀帳密',
            body: '麻布的自動同步需要代理登入網銀；Futari 以手動記帳為主，兩個人記下的，就是你們願意記下的。',
          },
        ],
        stepsHeading: '麻布記帳搬遷三步',
        step1: '在麻布記帳把要搬的交易一頁一頁截圖，不必處理匯出的加密檔（下方有完整做法）。',
        step2: '用 ChatGPT 把截圖整理成 CSV，免費版就夠；分類文字會原樣寫進 CSV，匯入時對得上的會歸到 Futari 的類別，其餘歸在「其他」。',
        step3: '把 CSV 上傳到這裡預覽，確認筆數和日期範圍對得上，再建立帳號完成匯入。',
        faq: [
          {
            question: '免費帳號還能把資料匯出來嗎？',
            answer: '2026 年 4 月收費制上路後，明細匯出屬於訂閱會員功能。不想為了搬家先訂閱的話，可以改用截圖：把交易畫面截下來請 ChatGPT 整理成 CSV，下方有完整步驟和可複製的提示詞。',
          },
          {
            question: '麻布記帳匯出的檔案打不開，怎麼辦？',
            answer: '麻布記帳匯出的檔案有加密，密碼是你的身分證字號，輸入前打不開。不想處理這一步的話，改用截圖：把交易畫面截下來請 ChatGPT 整理成 CSV，下方有完整步驟和可複製的提示詞。',
          },
          {
            question: '要截幾張圖？',
            answer: '建議 5–10 張，往下捲動蓋過你想搬的時間範圍即可。同一筆重複出現的，提示詞已請 ChatGPT 只留一筆。',
          },
          {
            question: '搬過來之後要訂閱嗎？',
            answer: '不用。Futari 的核心記帳、分攤與結算都在免費層，匯入也不收費。',
          },
          {
            question: 'ChatGPT 整理的分類會不會跑掉？',
            answer: '分類文字會原樣寫進 CSV；匯入時名稱對得上的會自動歸到 Futari 的類別，其餘先歸在「其他」，匯入後可以再逐筆改。',
          },
          {
            question: '麻布記帳會自動同步銀行，Futari 也會嗎？',
            answer: 'Futari 目前以手動記帳為主，專注在兩個人一起記下每筆共同支出；自動同步銀行不在現階段範圍。',
          },
        ],
      },
      andromoney: {
        heroKicker: 'ANDROMONEY → FUTARI',
        heroTitle: '你的 AndroMoney 資料，可以帶走',
        heroSubtitle: '從 AndroMoney 搬到 Futari：匯出 CSV，上傳預覽後，把多年的記帳和伴侶一起接著寫。',
        differentiators: [
          {
            title: '雙人帳本是預設',
            body: 'AndroMoney 是單人記帳的好手；Futari 則是為兩個人共用一本帳設計，記錄彼此都看得到。',
          },
          {
            title: '不用互傳檔案對帳',
            body: 'AndroMoney 的備份要自己動手；Futari 的帳存在雲端，一個人記下，另一個人馬上看見。',
          },
          {
            title: '不用在廣告和付費版之間選',
            body: 'AndroMoney 有廣告版與付費版；Futari 沒有廣告，核心記帳免費，不必為了去廣告而升級。',
          },
        ],
        stepsHeading: 'AndroMoney 搬遷三步',
        step1: '在 AndroMoney → 設定 → 匯出，把資料輸出成 CSV。',
        step2: '把 CSV 上傳到這裡預覽筆數。檔案第一行 AndroMoney 的標頭列不用先刪，Big5 或 UTF-8 編碼都讀得懂。',
        step3: '建立 Futari 帳號，到「設定 → 從其他 app 匯入」選 AndroMoney，再上傳同一份 CSV。名稱對得上的分類會自動歸好，其餘先放「其他」；付款人與分攤方式整批選一次：從單人帳換成兩個人的帳，多出來的就是這一步。',
        faq: [
          {
            question: '搬過來之後，AndroMoney 要留著嗎？',
            answer: '匯入是複製，不會動到 AndroMoney 裡的資料。CSV 先留一份，等兩個人都記順手了，再決定要不要刪掉原本的 App。匯入後 24 小時內、仍在同一章節時，也可以整批復原。',
          },
          {
            question: '匯入 AndroMoney 的 CSV 要付費嗎？',
            answer: '不用，匯入不收費。核心記帳也免費，沒有廣告。',
          },
          {
            question: '單人帳換成雙人帳，匯入時多了什麼？',
            answer: '每筆記錄都需要有付款人和分攤方式，而 AndroMoney 的檔案沒有這兩項，所以匯入時整批指定一次：付款人選你或對方，分攤方式選「全部我的」「全部對方的」或「一人一半」，匯入後再逐筆修改。這批是你一個人記的帳，不想讓它動到兩人之間的餘額，就選「全部我的」。',
          },
          {
            question: 'AndroMoney 的多帳戶，Futari 有對應嗎？',
            answer: 'Futari 是一本共同帳本，專注在兩個人的共同收支；不分多帳戶，而是用分攤模式記下每筆是誰付、怎麼分。',
          },
          {
            question: 'AndroMoney 的轉帳、期初餘額和外幣，匯入時會怎麼處理？',
            answer:
              '轉帳（付款和收款兩個帳戶欄都有值）與帳戶的期初餘額不是收支，這兩種列會略過，留在錯誤紀錄裡。只有付款欄有值的列匯成支出，只有收款欄有值的列匯成進帳，進帳的類別歸在「其他」。幣別不是 TWD 的列，金額照檔案裡的數字當成主幣別寫入，不換算也不另記原幣別，小數四捨五入到整數，匯入後再逐筆調整。',
          },
        ],
      },
      mobills: {
        heroKicker: 'MOBILLS → FUTARI',
        heroTitle: '你的 Mobills 資料，可以帶走',
        heroSubtitle: '從 Mobills 搬到 Futari：把交易畫面截圖，請 ChatGPT 整理成 CSV，上傳預覽後，和伴侶一起把記錄接著寫下去。',
        differentiators: [
          {
            title: '雙人共用，不是各記各的',
            body: 'Mobills 以個人理財為主；Futari 是兩個人共用的一本帳，共同支出記一次，兩邊都看得到。',
          },
          {
            title: '選好分法，餘額自動算',
            body: 'Mobills 沒有分攤這一步；在 Futari，每筆選好分法——對半、依比例、各付各、由一方負擔——餘額就自動算清。',
          },
          {
            title: '不用訂閱，也沒有廣告',
            body: 'Mobills 的進階功能要訂閱；Futari 的核心記帳、分攤與結算都免費，畫面裡沒有廣告。',
          },
        ],
        stepsHeading: 'Mobills 搬遷三步',
        step1: '在 Mobills 把要搬的交易一頁一頁截圖（下方有完整做法）。',
        step2: '用 ChatGPT 把截圖整理成 CSV，免費版就夠；分類文字會原樣寫進 CSV，匯入時對得上的會歸到 Futari 的類別，其餘歸在「其他」。',
        step3: '把 CSV 上傳到這裡預覽，確認筆數和日期範圍對得上，再建立帳號完成匯入。兩個人各自匯入各自的 CSV，記錄都會落在同一本共同帳本。',
        faq: [
          {
            question: 'Mobills 的匯出檔可以直接上傳嗎？',
            answer: 'Futari 目前沒有針對 Mobills 匯出檔的讀取支援，格式對不上的列會讀不到。改用截圖：把交易畫面截下來請 ChatGPT 整理成 CSV，下方有完整步驟和可複製的提示詞。',
          },
          {
            question: '要截幾張圖？',
            answer: '建議 5–10 張，往下捲動蓋過你想搬的時間範圍即可。同一筆重複出現的，提示詞已請 ChatGPT 只留一筆。',
          },
          {
            question: '匯錯了可以重來嗎？',
            answer: '可以。匯入後 24 小時內、仍在同一章節時，能整批復原。Mobills 裡的原始記錄不受影響。',
          },
          {
            question: 'Mobills 的進階功能要訂閱，搬過來也要嗎？',
            answer: '不用。Futari 匯入不收費，核心功能也不需要訂閱。',
          },
          {
            question: '我們兩個人都有 Mobills 的記錄，要怎麼合併？',
            answer: '各自匯入各自的檔案就好。每次匯入都可以指定預設付款人（你或對方）與分攤方式，兩份記錄最後落在同一本共同帳本。同一筆共同支出如果兩邊都記了，匯入前先留下其中一份；Futari 不會自動合併重複的記錄。',
          },
          {
            question: 'ChatGPT 整理的分類會不會跑掉？',
            answer: '分類文字會原樣寫進 CSV；匯入時名稱對得上的會自動歸到 Futari 的類別，其餘先歸在「其他」，匯入後可以再逐筆改。',
          },
          {
            question: 'Mobills 有預算功能，Futari 有嗎？',
            answer: 'Futari 不做預算上限，也不會提醒你超支——它記下你們花過的錢，呈現結果，但不替你們打分數。',
          },
        ],
      },
      manebo: {
        heroKicker: 'MANEBO → FUTARI',
        heroTitle: '你的 Manebo 資料，可以帶走',
        heroSubtitle: '從 Manebo 搬到 Futari：匯出交易 CSV，上傳預覽後，和伴侶一起把記錄接著寫下去。',
        intro: 'Manebo（まねーぼ）是日本獨立開發者打造的夫婦・情侶共有家計簿，至今仍活躍更新。不過它的 CSV 匯出屬於 Premium（月付訂閱）功能，免費版另有帳簿數與分類數的上限。如果你們想要一本資料進出都自由、核心功能免費的雙人帳本，這一頁是為搬家準備的。',
        differentiators: [
          {
            title: '資料進出都免費',
            body: '在 Manebo，把記錄匯出成 CSV 需要 Premium 訂閱；Futari 的匯入與匯出都不收費，支出、進帳和結算隨時帶得走。',
          },
          {
            title: '月底不必再對帳',
            body: '每筆選好分法，餘額自動累計；想結清時記一筆結算，不用等到月底才一次對帳。',
          },
          {
            title: '不跳廣告，也不跳解鎖視窗',
            body: '核心記帳永遠免費，畫面裡沒有廣告，也沒有中途跳出的解鎖視窗。',
          },
        ],
        stepsHeading: 'Manebo 搬遷三步',
        step1: '在 Manebo →「其他」→ CSV 匯出（Premium 功能），選擇時間範圍輸出 CSV。',
        step2: '把 CSV 上傳到這裡，先看筆數，確定匯出的範圍沒錯。Manebo 的 Shift_JIS 或 UTF-8 檔案都讀得懂，不用先轉檔。',
        step3: '建立 Futari 帳號，到「設定 → 從其他 app 匯入」選 Manebo（まねーぼ），再上傳同一份 CSV。匯出檔裡沒有付款人欄，所以付款人與分攤方式整批指定一次；Manebo 裡兩個人共有的記錄，在 Futari 本來就是同一本帳。',
        faq: [
          {
            question: '沒有訂閱 Premium，資料拿得出來嗎？',
            answer: 'Manebo 的 CSV 匯出是 Premium 功能。可以訂閱一個月、匯出後再取消；Futari 這邊的匯入不收費。',
          },
          {
            question: '匯入後還能修改嗎？',
            answer: '可以。匯入的記錄和手動記的一樣，能逐筆修改。匯入後 24 小時內、仍在同一章節時，也可以整批復原，改過的紀錄會一起移除。',
          },
          {
            question: 'Futari 這邊的匯入要付費嗎？',
            answer: '不用。Premium 只用在 Manebo 匯出 CSV 的那一步，Futari 的匯入與匯出都不收費。',
          },
          {
            question: 'Manebo 支援多帳本，Futari 怎麼處理？',
            answer: 'Futari 是一本兩人共用的帳，不分多帳本；用分攤模式記下每筆是誰付、怎麼分，餘額自動算清。',
          },
          {
            question: 'Manebo 的轉帳、進帳和分類，匯入後會變怎樣？',
            answer:
              'Type（種別）欄是 expense 的列匯成支出，income 匯成進帳，transfer（轉帳）會略過並留在錯誤紀錄裡；進帳的類別一律歸在「其他」。支出的分類是你在 Manebo 自己取的名字，只有對照表裡已有的名稱（目前是英文和繁體中文，日文名稱不在其中）會自動歸好，沒對上的合成「其他」一組。匯入前可以整組改選別的類別，但沒辦法依原名稱拆開。',
          },
        ],
      },
      'simple-daily-money': {
        heroKicker: 'SIMPLE DAILY MONEY → FUTARI',
        heroTitle: '簡單記帳的永久 VIP 帶不走，記錄帶得走',
        heroSubtitle: '那筆 VIP 是在簡單記帳裡買的，只能在簡單記帳用，換到哪個 App 都一樣。Futari 目前完全免費，記帳、雙人分攤、雲端同步和 CSV 匯出匯入都不用解鎖；舊記錄不必先買 VIP 匯出，用截圖就能搬過來。',
        // JSON-LD HowTo keeps the pre-#1926 title/description (decision on #1926).
        howToName: '你的簡單記帳資料，可以帶走',
        howToDescription: '簡單記帳的 CSV 匯出是 VIP 功能；不想為了搬家先付費，用截圖請 ChatGPT 整理成 CSV，一樣能把記錄搬到 Futari。',
        intro: '簡單記帳（SMoney）是 CMoney 集團旗下的人氣記帳 App，更新活躍、評價也好。不過它的共享帳本一次只能邀請一位，而且共享頁面只能查看、不能一起編輯；CSV 匯出則屬於 VIP 訂閱功能。想要兩個人都能動手記的同一本帳，下面是搬家的路。',
        differentiators: [
          {
            title: '一起記，不是只能看',
            body: '簡單記帳的共享帳本是「兩人各記各的、合併查看」；Futari 是同一本帳，兩個人都能新增與修改，每筆記錄彼此都看得到。',
          },
          {
            title: '誰欠誰，自動算',
            body: '合併報表看得到總數，算不出誰該補多少。Futari 每筆選好分法——對半、依比例、各付各——餘額自動結算。',
          },
          {
            title: '資料自由進出',
            body: '在簡單記帳，CSV 匯出是 VIP 功能；Futari 的匯入與匯出都免費，支出、進帳和結算隨時能匯出。',
          },
        ],
        stepsHeading: '簡單記帳搬遷三步',
        step1: '在簡單記帳把要搬的交易一頁一頁截圖，VIP 才有的匯出不必碰（下方有完整做法）。',
        step2: '用 ChatGPT 把截圖整理成 CSV，免費版就夠；分類文字會原樣寫進 CSV，匯入時對得上的會歸到 Futari 的類別，其餘歸在「其他」。',
        step3: '把 CSV 上傳到這裡預覽，確認筆數和日期範圍對得上，再建立帳號完成匯入。',
        faq: [
          {
            question: '簡單記帳的 CSV 匯出要訂 VIP，不付費搬得動嗎？',
            answer: '可以。簡單記帳的 CSV 匯出要 VIP，不想為了搬家先訂閱的話，改用截圖：把交易畫面截下來請 ChatGPT 整理成 CSV，下方有完整步驟和可複製的提示詞。',
          },
          {
            question: '要截幾張圖？',
            answer: '建議 5–10 張，往下捲動蓋過你想搬的時間範圍即可。同一筆重複出現的，提示詞已請 ChatGPT 只留一筆。',
          },
          {
            question: 'ChatGPT 免費版夠用，Futari 這邊有哪一步要收費嗎？',
            answer: '沒有。上傳預覽、類別對照和匯入都不收費，從簡單記帳截圖到進 Futari，整條路不需要訂閱任何東西。',
          },
          {
            question: 'ChatGPT 整理的分類會不會跑掉？',
            answer: '分類文字會原樣寫進 CSV；匯入時名稱對得上的會自動歸到 Futari 的類別，其餘先歸在「其他」，匯入後可以再逐筆改。',
          },
          {
            question: '我在簡單記帳買的（永久）VIP，搬過來會浪費嗎？',
            answer: '那筆 VIP 是在簡單記帳裡買的，不會、也不能轉移到其他 App，換去哪一家都一樣。Futari 目前完全免費，記帳、雙人分攤、雲端同步、CSV 匯出匯入都不需要另外解鎖，搬過來不會遇到功能被鎖住的狀況。',
          },
        ],
      },
      'fortune-city': {
        heroKicker: 'FORTUNE CITY → FUTARI',
        heroTitle: '你的記帳城市資料，可以帶走',
        heroSubtitle: '記帳城市把記帳變成遊戲；想把幾年的記錄搬到 Futari 和伴侶一起記，用截圖請 ChatGPT 整理成 CSV 就行——不用先為匯出訂閱。',
        intro: '記帳城市（SPARKFUL 出品）仍在活躍更新，不過近來不少用戶反映訂閱視窗與廣告變多了。它其實有 CSV 匯出，但屬於訂閱功能，官方說明也提到匯出檔可能需要自行轉換編碼才能正常開啟。不想為了離開先訂閱的話，下面的截圖流程走得通。',
        differentiators: [
          {
            title: '兩個人的帳，不是一個人的城市',
            body: '記帳城市是一座自己的城市，加上好友排行榜；Futari 是兩個人共用一本帳，每筆共同支出記一次，兩邊都看得到。',
          },
          {
            title: '記下一筆，就只是記下一筆',
            body: '沒有跳出的廣告，也沒有關不掉的解鎖視窗；記帳的節奏由你們決定。',
          },
          {
            title: '想離開，也帶得走',
            body: '在 Futari，匯出不需要訂閱，支出、進帳和結算會匯出成標準 UTF-8 CSV；哪天想離開，也一樣帶得走。',
          },
        ],
        stepsHeading: '記帳城市搬遷三步',
        step1: '在記帳城市打開帳目，往下捲動把要搬的交易截圖；城市畫面不用截（下方有完整做法）。',
        step2: '用 ChatGPT 把截圖整理成 CSV；日期、金額和分類照畫面帶過來，遊戲裡的城市進度不會進 CSV。',
        step3: '把 CSV 上傳到這裡預覽，沒問題就建立帳號，把這些記錄接在兩個人的帳本裡。',
        faq: [
          {
            question: '記帳城市不是有 CSV 匯出嗎？',
            answer: '有，但屬於訂閱功能，而且官方說明提到匯出檔在 Excel 打開可能出現亂碼、需要自行轉存編碼。沒訂閱的話，用下方截圖請 ChatGPT 整理的流程一樣能搬。',
          },
          {
            question: '截圖整理完，怎麼確認沒有漏？',
            answer: '上傳後的預覽會列出筆數、日期範圍和最常出現的分類，和記帳城市裡的數字對一下；缺了一段就回頭補截那一段，再整理一次。',
          },
          {
            question: '記帳城市的訂閱視窗那麼多，Futari 也會有嗎？',
            answer: '不會。Futari 沒有廣告，也沒有中途跳出的解鎖視窗；匯入同樣不收費。',
          },
          {
            question: '記帳城市的遊戲進度會一起搬嗎？',
            answer: '不會，搬過來的是你的記帳資料（日期、金額、分類）；遊戲進度留在原 App，Futari 專注在兩個人的帳本本身。',
          },
        ],
      },
      cashman: {
        heroKicker: 'CASHMAN → FUTARI',
        heroTitle: '你的 CashMan 資料，可以帶走',
        heroSubtitle: '用了很久的 CashMan，想換成兩個人一起記？用截圖請 ChatGPT 整理成 CSV，就能把記錄搬到 Futari。',
        differentiators: [
          {
            title: '從單人帳換成雙人帳',
            body: 'CashMan 是單人記帳的老幫手；換到 Futari，兩個人記在同一本帳上，誰付的、怎麼分都一目了然。',
          },
          {
            title: '不用在腦中記帳',
            body: '單人帳裡，共同支出要自己記誰多付了；Futari 每筆標好付款人與分法，餘額自動累計。',
          },
          {
            title: '雲端同步、隨時帶走',
            body: '記錄存在雲端，換手機不怕不見；想離開時，支出、進帳和結算都能匯出 CSV 帶走。',
          },
        ],
        stepsHeading: 'CashMan 搬遷三步',
        step1: '在 CashMan 從最近一筆往回捲動截圖，一直截到你想搬的最早那天（下方有完整做法）。',
        step2: '用 ChatGPT 把截圖整理成 CSV；CashMan 沒有匯出可用，所以截圖就是你的匯出檔。',
        step3: '把 CSV 上傳到這裡預覽，確認幾年的記錄都在，再建立帳號完成匯入。',
        faq: [
          {
            question: 'CashMan 沒有匯出功能，資料真的搬得過來嗎？',
            answer: '可以。沒有匯出時，截圖就是匯出：把交易畫面截下來，請 ChatGPT 依固定欄位整理成 CSV，下方有完整步驟和可複製的提示詞。',
          },
          {
            question: '截圖裡有些列被切掉了怎麼辦？',
            answer: '重截一張把那幾列包進去就行；同一筆在兩張截圖都出現也沒關係，提示詞已請 ChatGPT 把重複的只留一筆。',
          },
          {
            question: 'CashMan 本身免費，換到 Futari 要付費嗎？',
            answer: '不用。Futari 的核心記帳也是免費的，雙人共用、分攤和匯出都不需要加價。',
          },
          {
            question: '用很久了，幾年的記錄都能搬嗎？',
            answer: '可以，只要截圖蓋到的範圍都能整理成 CSV；筆數多的話分批截圖、分批上傳即可。',
          },
        ],
      },
      '1money': {
        heroKicker: '1MONEY → FUTARI',
        heroTitle: '你的 1Money 資料，可以帶走',
        heroSubtitle: '喜歡 1Money 的簡潔，但想兩個人一起記？用截圖請 ChatGPT 整理成 CSV，就能搬到 Futari。',
        differentiators: [
          {
            title: '兩個人共用一本帳',
            body: '1Money 把帳記在一個人名下；換到 Futari，共同支出只記一次，付款人和分法也一起標好。',
          },
          {
            title: '記完就知道誰欠誰',
            body: '每筆選好分法，餘額自動更新；兩個人不必再用另一份試算表對帳。',
          },
          {
            title: '多幣別也記得清楚',
            body: '出國或跨幣別的支出照樣記，回頭看帳目一樣清楚。',
          },
        ],
        stepsHeading: '1Money 搬遷三步',
        step1: '在 1Money 把要搬的交易截圖，讓金額旁的幣別一起入鏡（下方有完整做法）。',
        step2: '用 ChatGPT 把截圖整理成 CSV；每筆的幣別會寫進 currency 欄，一起帶過來。',
        step3: '把 CSV 上傳到這裡預覽，筆數和日期範圍對得上，就建立帳號完成匯入；非台幣的列會照原數字先匯入，換算之後再調。',
        faq: [
          {
            question: '1Money 沒有完整匯出，資料真的搬得過來嗎？',
            answer: '即使沒有完整匯出，把交易截圖請 ChatGPT 整理成 CSV 一樣能搬——下方有完整步驟和可複製的提示詞，免費版 ChatGPT 就能做。',
          },
          {
            question: '免費版 ChatGPT 夠用嗎？',
            answer: '夠用。提示詞已經把輸出格式寫死，免費版照著做就行；記錄很多的話，分批截圖、分批整理就好。',
          },
          {
            question: '1Money 的進階功能要付費，搬過來呢？',
            answer: 'Futari 的核心記帳、雙人帳本、分攤與結算都免費，匯入也不收費。',
          },
          {
            question: '多幣別的記錄會跑掉嗎？',
            answer: '幣別會一起整理進 CSV；非台幣的會照原數字先匯入，換算可以在匯入後逐筆調整。',
          },
        ],
      },
      icost: {
        heroKicker: 'ICOST → FUTARI',
        heroTitle: '你的 iCost 資料，可以帶走',
        heroSubtitle: 'iCost 只有 iOS，想兩個人跨平台一起記？用截圖請 ChatGPT 整理成 CSV，就能搬到 Futari。',
        differentiators: [
          {
            title: '兩個人、跨平台一起記',
            body: 'iCost 限 iOS；Futari 是 iOS／Android／Web 都能用的雙人帳本，另一半用什麼手機都行。',
          },
          {
            title: '共同開銷，各自分好',
            body: '每筆標好是誰付的、怎麼分，餘額隨記隨更新，不用另外拉一張試算表。',
          },
          {
            title: '免費，不分平台',
            body: 'iCost 含內購；Futari 的核心記帳免費、沒有廣告，用 iOS、Android 或瀏覽器都一樣。',
          },
        ],
        stepsHeading: 'iCost 搬遷三步',
        step1: '在 iPhone 上打開 iCost，把要搬的交易截圖（下方有完整做法）。',
        step2: '把 iPhone 上的截圖交給 ChatGPT 整理成 CSV——下方有可直接複製的提示詞。',
        step3: '把 CSV 上傳到這裡預覽，再建立帳號完成匯入；另一半用 iPhone 或 Android 都能一起記。',
        faq: [
          {
            question: 'iCost 只有 iOS 也沒有匯出，資料搬得走嗎？',
            answer: '可以。iCost 目前沒有匯出可用，所以改走截圖：把交易畫面截下來，請 ChatGPT 依固定欄位整理成 CSV，再上傳到下方預覽。',
          },
          {
            question: 'ChatGPT 整理出來的 CSV 長什麼樣？',
            answer: '固定六欄：date、category、amount、description、currency、kind，kind 填 expense 或 income。下方有範例，上傳時 Futari 靠這幾欄認得這份檔案。',
          },
          {
            question: 'iCost 有內購，Futari 呢？',
            answer: 'Futari 目前核心記帳免費、沒有廣告，匯入也不收費。',
          },
          {
            question: '另一半用 Android，也能一起用嗎？',
            answer: '可以。Futari 有 iPhone App、Android App 和網頁版，兩個人用不同手機也能共用同一本帳。',
          },
        ],
      },
      splitwise: {
        heroKicker: 'SPLITWISE → FUTARI',
        heroTitle: '你的 Splitwise 紀錄，可以帶走',
        heroSubtitle: '從 Splitwise 搬到 Futari：把群組或好友的交易匯出成試算表，上傳預覽後，兩個人接著把日常記下去。',
        intro: 'Splitwise 是很多人分帳的起點，群組與好友的交易都能匯出成試算表帶走：網頁版在群組頁右上角的齒輪選「Export spreadsheet」，手機則在標題列右滑找到「Export」。免費帳號每天可新增 4 筆支出，幣別換算、收據掃描、圖表等功能屬於 Splitwise Pro。如果你們想要的不只是分帳，而是一本日常都記得下的共同帳本，這一頁是為此準備的。',
        differentiators: [
          {
            title: '不只分帳，是一本共同帳本',
            body: '支出、收入、分類與每月回顧都在同一本帳裡；分攤與結算只是其中一段。',
          },
          {
            title: '每天記幾筆都可以',
            body: '核心記帳沒有每日筆數上限，也沒有廣告，兩個人想記就記。',
          },
          {
            title: '多幣別內建',
            body: '旅行時用當地幣別記下，主幣別的餘額自動換算好，不必另外升級。',
          },
        ],
        stepsHeading: 'Splitwise 搬遷三步',
        step1: '在 Splitwise 打開群組或好友頁，用「Export spreadsheet」下載試算表。',
        step2: '把 CSV 上傳到這裡，預覽筆數和常出現的分類。',
        step3: '建立 Futari 帳號，到「設定 → 從其他 app 匯入」選 Splitwise，再上傳同一份 CSV。每筆交易以總金額（Cost）匯成一筆支出，付款人與分攤方式整批指定一次。Splitwise 的試算表留著當備份，隨時可以回頭查。',
        faq: [
          {
            question: 'Splitwise 的資料怎麼搬到 Futari？',
            answer: '日期、說明、分類和總金額會帶過來，一筆交易一筆支出。結清（Payment）的列和 Total balance 那一列不會匯入，留在錯誤紀錄裡；Splitwise 裡「誰欠誰」的餘額也不會跟著過來。分類名稱對得上的（例如 Groceries、Rent）自動歸好，其餘先合成「其他」一組。兩個人都匯出了同一個群組的話，只匯入其中一份，Futari 不會自動去重。',
          },
          {
            question: '匯出的欄位和 Futari 一樣嗎？',
            answer: '不完全一樣，但讀得進來。Futari 讀的是日期、說明、分類、總金額（Cost）和幣別；每個人各自的分攤欄不會讀，所以付款人與分攤方式在匯入時整批指定一次。想讓這批舊帳不影響現在的餘額，就選「全部我的」；選「一人一半」的話，這批的每一筆都會算進兩人之間的餘額。',
          },
          {
            question: 'Splitwise 免費版每天只能記 4 筆，Futari 呢？',
            answer: '核心記帳沒有每日筆數上限，匯入也不收費。',
          },
          {
            question: '我們也用它記旅行的帳，Futari 有對應的做法嗎？',
            answer: '有。Futari 的旅行帳本把一趟旅行的支出獨立記，可以用當地幣別，結束後折回主帳本，日常的帳不會被旅行洗掉。',
          },
          {
            question: 'Splitwise 裡幣別不是 TWD 的帳，匯入後金額會怎樣？',
            answer:
              'Currency 欄不是 TWD 的列，金額照檔案裡的數字寫成主幣別，不換算，也不另記原幣別；小數四捨五入到整數。這類列匯入後可以逐筆改金額。',
          },
        ],
      },
      suishouji: {
        heroKicker: 'SUISHOUJI → FUTARI',
        heroTitle: '你的隨手記資料，可以帶走',
        heroSubtitle: '隨手記用戶很多；想要一個一開始就為兩個人設計的帳本？用截圖請 ChatGPT 整理成 CSV，就能搬到 Futari。',
        differentiators: [
          {
            title: '雙人是預設，不用另設共享',
            body: '隨手記要另外開共享帳本；Futari 進來就是兩個人的帳，不必額外設定。',
          },
          {
            title: '有共享，也有分攤',
            body: '對半、依比例、各付各、由一方負擔，每筆選一種；隨手記的共享帳本沒有這一層，Futari 內建。',
          },
          {
            title: '不用會員，沒有廣告',
            body: '隨手記含廣告與會員方案；Futari 核心記帳免費、沒有廣告，兩個人共用也不需要加入會員。',
          },
        ],
        stepsHeading: '隨手記搬遷三步',
        step1: '在隨手記把要搬的交易明細截圖，不必先加入會員（下方有完整做法）。',
        step2: '請 ChatGPT 讀懂截圖、整理成 CSV，免費版就能做；提示詞在下方，複製貼上即可。',
        step3: '把 CSV 上傳到這裡預覽，確認後建立帳號；兩個人的共享不必另外設定。',
        faq: [
          {
            question: '隨手記要會員才能匯出，資料還搬得走嗎？',
            answer: '隨手記的資料匯出需要會員；不想為了搬家加入會員，可以改用截圖：把交易畫面截下來，請 ChatGPT 整理成 CSV，再上傳到下方。',
          },
          {
            question: '截圖要蓋到多久以前的記錄？',
            answer: '往下捲到你想搬的最早一天為止；一般 5–10 張就夠，記錄很多的話，分批截圖、分批整理成 CSV，再分次上傳。',
          },
          {
            question: '會員才能用的功能，搬過來也要嗎？',
            answer: '不用。Futari 的核心記帳、雙人共用和分攤都免費，不需要會員；匯入也不收費。',
          },
          {
            question: '隨手記有共享帳本，跟 Futari 一樣嗎？',
            answer: 'Futari 不需要另外開共享——進來就是兩個人的共同帳，還內建分攤與結算，這是它和單人 App 加共享功能最不一樣的地方。',
          },
        ],
      },
    },
  },

  seo: {
    landing: {
      title: '情侶記帳，共享帳本與自動分攤｜Futari 伴侶記帳 App',
      description: '情侶記帳用 Futari：兩個人一本共享帳本，花費自動分攤、AA 結算。伴侶、夫妻的雙人記帳都適用，iPhone、Android 和網頁版都能用。',
      ogDescription: 'Futari 是為夫妻、伴侶設計的共同帳本——一起記帳、自動分攤、AA 結算，看見兩個人的生活全貌。',
    },
    signIn: {
      title: '登入 Futari · 兩個人的雙人記帳',
      description: '用 Google 或 Apple 登入後，會進到你們共用的帳本——伴侶一起記下日常開銷與愛車油耗，也照看保險與愛物。',
      ogDescription: '用 Google 或 Apple 登入，進到兩個人的家計簿。',
      /** Keep in sync with `invite.meta` — see the note there. (#1016) */
      invite: {
        title: '有人邀請你一起記帳 · Futari',
        description: '有人邀請你加入一本兩個人共用的帳本。登入後就能加入。',
        ogDescription: '兩個人的共同帳本。登入後就能加入。',
      },
    },
    terms: {
      title: '服務條款 · Futari',
      description: 'Futari 的服務條款：使用雙人共用帳本前需要知道的事，包括帳號刪除、服務調整與適用法律。',
    },
    privacy: {
      title: '隱私權政策 · Futari',
      description: 'Futari 如何蒐集、使用和保存你的資料：蒐集哪些資料、怎麼加密、保留多久、用到哪些第三方服務，以及你的權利。',
    },
    migrate: {
      honeydue: {
        title: '從 Honeydue 搬家到 Futari｜資料匯入',
        description: 'Honeydue 替代方案首選。Futari 是專為夫妻、伴侶設計的共同帳本，3 分鐘完成搬家、繼續一起記帳。免費、無廣告、只開放給你們倆。',
        ogDescription: 'Honeydue 用戶的下一站：3 分鐘搬遷到 Futari，雙人記帳繼續。',
      },
      spendee: {
        title: '從 Spendee 搬家到 Futari｜CSV 匯入',
        description: 'Spendee 伴侶記帳替代方案——把 Spendee 的 CSV 匯入 Futari，這個專為夫妻、伴侶設計的共同帳本，雙人共享免費內建，不必再為解鎖付費。',
        ogDescription: 'Spendee 用戶的雙人記帳新選擇：上傳 CSV，3 分鐘搬完。',
      },
      cwmoney: {
        title: '從 CWMoney 搬家到 Futari｜免費雙人分帳',
        description: 'CWMoney 用戶的雙人記帳新選擇。CWMoney 的共同帳本要解 VIP，也沒有費用分攤；Futari 兩樣都免費內建。用 Excel 轉換模板把 CWMoney 資料整理成 CSV 就能搬家，和對方一起接著記。',
        ogDescription: 'CWMoney 用戶的下一站：免費分帳，Excel 轉 CSV 搬進 Futari。',
      },
      moneybook: {
        title: '從麻布記帳搬家到 Futari｜截圖匯入',
        description: '麻布記帳資料怎麼搬到雙人帳本？把交易畫面截圖，請 ChatGPT 整理成 CSV，再上傳到 Futari 這個專為夫妻、伴侶設計的共同帳本，和對方一起接著記。免費、無廣告、只開放給你們倆。',
        ogDescription: '麻布記帳用戶的雙人記帳新選擇：截圖整理成 CSV，搬進 Futari。',
      },
      andromoney: {
        title: '從 AndroMoney 搬家到 Futari｜CSV 匯入',
        description: 'AndroMoney 資料匯出後怎麼搬到雙人帳本？把 CSV 匯入 Futari 這個專為夫妻、伴侶設計的共同帳本，和對方一起接著記帳。免費、無廣告、只開放給你們倆。',
        ogDescription: 'AndroMoney 用戶的雙人記帳新選擇：匯出 CSV，搬進 Futari。',
      },
      mobills: {
        title: '從 Mobills 搬家到 Futari｜截圖匯入',
        description: 'Mobills 資料怎麼搬到雙人帳本？把交易畫面截圖，請 ChatGPT 整理成 CSV，再上傳到 Futari 這個專為夫妻、伴侶設計的共同帳本，和對方一起接著記帳。免費、無廣告、只開放給你們倆。',
        ogDescription: 'Mobills 用戶的雙人記帳新選擇：截圖整理成 CSV，搬進 Futari。',
      },
      manebo: {
        title: '從 Manebo 搬家到 Futari｜情侶共同記帳',
        description: 'Manebo 用戶的雙人記帳新選擇。把 Manebo 的 CSV 匯入 Futari——這個專為情侶、夫妻設計的共同帳本，內建分攤結算、免費無廣告，和對方一起接著記。',
        ogDescription: 'Manebo 用戶的下一站：匯出 CSV，搬進 Futari 情侶共同記帳。',
      },
      'simple-daily-money': {
        title: '簡單記帳永久 VIP 換 App 帶不走，記錄帶得走｜Futari',
        description: '永久 VIP 不能轉到其他 App，記帳記錄可以帶走。不必先買 VIP 匯出，截圖請 ChatGPT 整理成 CSV，就能搬進目前完全免費的 Futari。',
        ogDescription: '簡單記帳用戶搬家指南：截圖→ChatGPT→CSV，搬進 Futari 雙人記帳。',
      },
      'fortune-city': {
        title: '從記帳城市搬家到 Futari｜不用訂閱也能把記錄搬出來',
        description: '記帳城市的 CSV 匯出要訂閱，匯出檔還可能要自己轉編碼？截圖請 ChatGPT 整理成 CSV，搬到 Futari 這個專為夫妻、伴侶設計的共同帳本，兩個人一起記帳。免費、無廣告、只開放給你們倆。',
        ogDescription: '記帳城市要訂閱才能匯出？截圖→ChatGPT→CSV，免費搬進 Futari 雙人記帳。',
      },
      cashman: {
        title: '從 CashMan 搬家到 Futari｜截圖轉 CSV',
        description: 'CashMan 沒有 CSV 匯出？截圖請 ChatGPT 整理成 CSV，上傳到 Futari 這個專為夫妻、伴侶設計的共同帳本，兩個人一起接著記。免費、無廣告、只開放給你們倆。',
        ogDescription: 'CashMan 用戶搬家指南：截圖→ChatGPT→CSV，搬進 Futari 雙人記帳。',
      },
      '1money': {
        title: '從 1Money 搬家到 Futari｜截圖轉 CSV',
        description: '1Money 沒有完整匯出？截圖請 ChatGPT 整理成 CSV，上傳到 Futari 這個專為夫妻、伴侶設計的共同帳本，兩個人一起接著記。免費、無廣告、只開放給你們倆。',
        ogDescription: '1Money 用戶搬家指南：截圖→ChatGPT→CSV，搬進 Futari 雙人記帳。',
      },
      icost: {
        title: '從 iCost 搬家到 Futari｜截圖轉 CSV',
        description: 'iCost 只有 iOS、沒有 CSV 匯出？截圖請 ChatGPT 整理成 CSV，上傳到 Futari 這個跨平台的雙人共同帳本，兩個人一起接著記。免費、無廣告、只開放給你們倆。',
        ogDescription: 'iCost 用戶搬家指南：截圖→ChatGPT→CSV，搬進 Futari 雙人記帳。',
      },
      splitwise: {
        title: '從 Splitwise 搬家到 Futari｜匯出試算表、CSV 匯入',
        description: 'Splitwise 的群組與好友交易可以匯出試算表帶走。上傳到 Futari 這個為夫妻、伴侶設計的共同帳本，分攤、結算與日常記帳都在同一本帳裡。免費、無廣告、只開放給你們倆。',
        ogDescription: 'Splitwise 用戶搬家指南：匯出試算表 → 上傳 CSV → 搬進 Futari 雙人記帳。',
      },
      suishouji: {
        title: '從隨手記搬家到 Futari｜截圖轉 CSV',
        description: '隨手記想換成雙人帳本？截圖請 ChatGPT 整理成 CSV，上傳到 Futari 這個專為夫妻、伴侶設計的共同帳本，兩個人一起接著記。免費、無廣告、只開放給你們倆。',
        ogDescription: '隨手記用戶搬家指南：截圖→ChatGPT→CSV，搬進 Futari 雙人記帳。',
      },
    },
    migrateHub: {
      title: '從其他記帳 App 搬到 Futari｜搬遷指南總覽',
      description: '正在找 Honeydue、Spendee、CWMoney、麻布記帳等記帳 App 的替代方案？Futari 是為兩個人做的免費共同帳本，支援 CSV 匯入，幾分鐘就能把過去的紀錄搬過來。',
      ogDescription: '你現在用哪一個記帳 App？挑一個，把過去的紀錄一起搬到 Futari。',
    },
    useCaseHub: {
      title: '雙人記帳的 10 種情境｜同居、新婚、旅行、寵物 — Futari',
      description: '同居生活費怎麼分、新婚夫妻的帳怎麼記、旅行費用怎麼對、養寵物多了哪些開銷——不同的日子，記帳的難處不一樣。這裡是 Futari 為 10 種雙人情境寫的說明，挑最接近你們的那一個。',
      ogDescription: '10 種雙人記帳情境，挑最接近你們生活的那一個——Futari 雙人帳本，免費、無廣告、只開放給你們倆。',
    },
    useCase: {
      cohabitation: {
        title: '同居 AA 制記帳｜同居生活費怎麼分？Futari',
        description: '同居生活費怎麼分才不傷感情？Futari 是專為伴侶設計的雙人帳本，支援 AA 對半、按比例、全額等多種分攤模式，輕鬆記下每筆同居開銷，清楚看見兩個人的生活。',
        ogDescription: '同居 AA 制最適合的記帳工具——Futari 雙人帳本，免費、無廣告、只開放給你們倆。',
      },
      newlyweds: {
        title: '新婚家計分攤｜夫妻記帳怎麼記？Futari',
        description: '新婚生活費怎麼分攤？Futari 是為夫妻、伴侶設計的共同帳本，結婚後帳怎麼管一看就懂——日常開銷、愛物、旅行，兩個人的生活全都在一本帳裡。',
        ogDescription: '新婚夫妻的家計首選——Futari 雙人帳本，從日常到愛物，一起記。',
      },
      'pet-owners': {
        title: '寵物費用記帳｜貓咪醫療費、日常開銷怎麼記？Futari',
        description: '寵物家庭開銷怎麼記帳？Futari 讓你把貓咪、狗狗關聯到每筆支出，醫療費、疫苗、日常用品一目瞭然，兩個人一起照顧、一起記帳，看見毛孩的每一筆心意。',
        ogDescription: '寵物家庭的雙人記帳工具——Futari，把每筆費用關聯到毛孩，清楚看見愛的重量。',
      },
      travel: {
        title: '旅行費用分攤｜出遊帳本怎麼記？Futari',
        description: '旅行費用怎麼分才清楚？Futari 旅行子帳本讓出遊支出跟日常帳分開，回來之後一目瞭然誰出了多少，不用在群組裡對帳。免費、無廣告、只開放給你們倆。',
        ogDescription: '出遊帳本不再亂——Futari 旅行子帳本，把這趟旅行的費用記清楚。',
      },
      roommates: {
        title: '室友分攤帳｜同住費用怎麼分？Futari',
        description: '房租、水電、日常開銷怎麼和室友分攤？Futari 是專為兩人設計的帳本，支援對半、按比例等多種分攤模式，清楚記下每筆同住費用，不再靠記憶追帳。',
        ogDescription: '室友分攤最清楚的帳本工具——Futari，每筆記清楚，不用靠記憶。',
      },
      'monthly-bills': {
        title: '每月固定開銷記帳｜房租水電怎麼一起管？Futari',
        description: '房租、水電、網路、保險——每月固定支出怎麼和伴侶一起記？Futari 讓兩個人即時看到固定帳，清楚知道誰付了什麼、餘額怎麼走。免費、只開放給你們倆。',
        ogDescription: '兩個人的固定開銷——Futari，每月必要支出一起看，不再只靠其中一人記。',
      },
      'big-purchases': {
        title: '大筆支出計畫｜購車換機怎麼和伴侶一起記？Futari',
        description: '購車、換電腦、旅遊基金——大筆支出怎麼和伴侶一起規劃記帳？Futari 讓每筆大額費用關聯到對應愛物，清楚看見這項支出的完整樣貌。免費、只開放給你們倆。',
        ogDescription: '大筆支出不再說不清——Futari，把每項重要花費記清楚、兩個人一起看到。',
      },
      dining: {
        title: '外食費用記帳｜吃飯開銷怎麼和另一半一起記？Futari',
        description: '每天吃飯、外送、咖啡——飲食開銷最容易不知不覺累積。Futari 讓兩個人的外食費用一起記、一起看，輕鬆知道這個月吃了多少。免費、無廣告、只開放給你們倆。',
        ogDescription: '外食帳不再算不清——Futari，把兩個人的飲食開銷一起記清楚。',
      },
      parenting: {
        title: '育兒費用記帳｜寶寶花費怎麼和另一半一起記？Futari',
        description: '奶粉、尿布、回診、保險——育兒開銷零碎又頻繁，兩個人一起記才不漏。Futari 讓每筆育兒費用關聯到小孩，清楚看見寶貝的每一筆支出。免費、只開放給你們倆。',
        ogDescription: '育兒記帳首選——Futari，把每筆寶寶費用記下來，兩個人一起看見。',
      },
      'aa-split': {
        title: 'AA 制記帳｜輪流付帳怎麼算清楚？Futari',
        description: 'AA 制、輪流付、各負擔一類費用——不管你們怎麼分，Futari 都能記清楚。雙人記帳專為兩個人設計，餘額自動計算，誰欠誰多少一眼就知道。免費、只開放給你們倆。',
        ogDescription: 'AA 制記帳最清楚的工具——Futari，選好分法，帳就自動算好。',
      },
    },
    featureOuting: {
      title: '出遊分帳：丟一個連結，朋友不用下載就能一起記｜Futari',
      description: '跟朋友出遊，誰付了什麼、誰該轉給誰，記在同一個地方。開一個出遊、把連結丟到群組，朋友點開選自己的名字就能記，不用下載、不用註冊，最多 20 人。',
      ogDescription: '開一個出遊、把連結丟到群組，朋友點開選自己的名字就能一起記帳，不用下載、不用註冊。',
    },
    featureShortcuts: {
      title: 'iPhone 捷徑記帳：Apple Pay、LINE Pay 付款後打開「新增紀錄」 | Futari',
      description: '用 iPhone 的捷徑，在 Apple Pay 或 LINE Pay 付款後打開 Futari 的「新增紀錄」，金額先填好，由你確認後儲存。Futari 不連結付款帳戶，也不讀付款資料。',
      ogDescription: '付款後，iPhone 捷徑打開 Futari 的「新增紀錄」，金額、分類和描述先填好，儲存由你按。',
    },
  },
  useCase: {
    backToHome: '← 回 Futari 首頁',
    featuresHeading: 'Futari 怎麼幫到你們',
    faqHeading: '常見問題',
    ctaLabel: '免費開始記帳',
    features: {
      split: {
        title: '多種分攤模式',
        body: 'AA 對半、按比例、全額由某一方負擔——選定之後，帳就幫你算好，不用每次手動換算。',
      },
      trip: {
        title: '旅行子帳本',
        body: '出遊的錢和日常帳分開記，回來之後清楚看見這趟誰出了多少，不需要在群組裡對帳。',
      },
      asset: {
        title: '愛物費用記帳',
        body: '每筆支出可以關聯到你們共同照顧的對象——車、房、小孩、寵物、植物，費用自動歸類。',
      },
      realtime: {
        title: '即時同步',
        body: '其中一個人記下去，另一個人馬上看得到。不需要截圖傳 LINE，帳本就是對話本身。',
      },
      encrypt: {
        title: '只開放給你們倆',
        body: '帳本只對你們兩人的帳號開放。連線以 HTTPS 加密，寶寶本名、身分證字號這類機敏資料，也會另外加密才存進資料庫。',
      },
      history: {
        title: '章節式記憶',
        body: '同居、結婚、換工作、搬新家——每個人生階段都可以是一個新章節，過去的帳永遠在。',
      },
    },
    otherCases: {
      heading: '其他情境',
    },
    hub: {
      heroKicker: '兩個人，十種日子',
      heroTitle: '你們現在，是哪一種一起生活？',
      heroSubtitle: '剛搬在一起、剛結婚、養了一隻貓、在計畫下一趟旅行——每種日子會遇到的帳都不太一樣。挑一個最接近你們的，看看 Futari 在那裡能幫上什麼。',
      heading: '挑一個最接近你們的',
      cardCta: '看這個情境',
      breadcrumbLabel: '使用情境',
      items: {
        cohabitation: {
          name: '同居生活費',
          description: '房租、水電、生活用品——搬在一起之後最先要面對的那幾筆。',
        },
        newlyweds: {
          name: '新婚夫妻',
          description: '兩個人的收入合成一本帳，從婚後第一個月開始記。',
        },
        'pet-owners': {
          name: '寵物家庭',
          description: '飼料、看診、預防針——多了一個成員，也多了一份共同的開銷。',
        },
        travel: {
          name: '旅行分攤',
          description: '訂房他付、車票你付，回來之後不用再翻聊天記錄對帳。',
        },
        roommates: {
          name: '室友分攤',
          description: '不是伴侶也能共用一本帳，水電網路平分得清清楚楚。',
        },
        'monthly-bills': {
          name: '每月固定費',
          description: '房租、保險、訂閱服務——每個月都會來的那幾筆。',
        },
        'big-purchases': {
          name: '大筆支出',
          description: '家電、家具、機票——一次付一大筆，分攤方式先說好比較安心。',
        },
        dining: {
          name: '外食費用',
          description: '這頓我的、下頓你的，日常吃飯的帳也留得住。',
        },
        parenting: {
          name: '育兒費用',
          description: '尿布、保母、才藝班，孩子的花費獨立看得見。',
        },
        'aa-split': {
          name: 'AA 制記帳',
          description: '對半、按比例、全額由一方——AA 不只一種分法。',
        },
      },
    },
    pages: {
      cohabitation: {
        heroKicker: '同居生活費 AA 制',
        heroTitle: '同居了，帳怎麼記才不傷感情？',
        heroSubtitle: '從第一筆房租開始，兩個人的帳就應該一起記。Futari 是從一開始就假設「使用者是兩個人」的帳本——不是個人記帳工具硬拗成雙人用途。',
        painPoints: [
          {
            heading: '「上個月到底誰多出了多少？」',
            body: '房租、水電、生活用品——同居支出很零碎，靠記憶或群組訊息很快就亂掉。Futari 讓每筆支出都清楚標記是誰付的、怎麼分攤，月底不用再對帳。',
          },
          {
            heading: '「AA 制還是按薪水比例比較公平？」',
            body: '沒有一種分法適合所有人。Futari 支援對半、按比例、全額負擔，選定之後帳自動算，換算的事交給工具，你們只需要專注在一起生活。',
          },
          {
            heading: '「搬在一起之後，才發現帳更難記了。」',
            body: '單身的時候自己記自己的，同居之後費用交錯，反而更難看清楚。Futari 讓兩個人的帳放在同一個地方，即時同步，一方記下去另一方馬上看到。',
          },
        ],
        faq: [
          {
            question: '同居記帳 app 有哪些選擇？',
            answer: 'Futari 是專為伴侶設計的雙人帳本，從一開始就預設兩個人一起使用，支援多種分攤模式、即時同步，帳本只開放給你們倆。不需要把個人記帳工具改造成雙人版。',
          },
          {
            question: '同居 AA 制要怎麼記帳比較清楚？',
            answer: '建議把每筆支出記下來並標記分攤方式——對半、按比例、或全額由某人負擔。Futari 會自動累計餘額，讓你隨時看到目前誰多出了多少，不需要月底才對帳。',
          },
          {
            question: '兩個人都要付費嗎？',
            answer: '不用。雙人帳本、多種分攤模式和即時同步都免費，邀請另一半加入也不需要另外開通什麼。',
          },
        ],
      },
      newlyweds: {
        heroKicker: '新婚夫妻家計記帳',
        heroTitle: '結婚之後，帳要怎麼一起管？',
        heroSubtitle: '新婚生活的第一本帳，從日常開銷到愛物、旅行，Futari 讓兩個人的生活費用都有地方安放。',
        painPoints: [
          {
            heading: '「結婚後各付各的，還是合在一起記？」',
            body: '新婚家計沒有標準答案。有人全合、有人部分合、有人維持各自 AA。Futari 支援各種模式，不管你們怎麼決定，帳本都能配合。',
          },
          {
            heading: '「車子、保險、未來買房——這些費用怎麼一起記？」',
            body: '婚後的費用不只是日常開銷，還有愛物、保險、大筆支出。Futari 讓每筆支出可以關聯到具體的愛物，車的費用、保險費——各自歸位，不混在一起。',
          },
          {
            heading: '「出遊的錢和日常帳混在一起，回來之後根本算不清楚。」',
            body: '旅行支出另立帳本，回來之後清楚看見這趟誰出了多少。Futari 的旅行子帳本讓你不用在群組裡對帳，一切都已經記好了。',
          },
        ],
        faq: [
          {
            question: '新婚夫妻的家計怎麼管最好？',
            answer: '沒有最好的方式，只有最適合你們的方式。重要的是把帳記下來，讓兩個人都清楚目前的狀況。Futari 提供多種分攤模式，可以隨生活狀態調整。',
          },
          {
            question: '夫妻記帳要分開記還是合在一起？',
            answer: 'Futari 的設計是兩個人共用一本帳，每筆支出都清楚標記是誰付的、怎麼分攤，而不是把兩個人的帳強制合併。你們可以選擇對半 AA、按比例，或某類支出由某人全額負擔。',
          },
          {
            question: 'Futari 支援什麼樣的愛物記錄？',
            answer: '目前支援車輛（含油耗紀錄）、房子、小孩、寵物、植物、保險和物品，每筆支出都可以關聯到對應的愛物，讓費用歸類更清晰。',
          },
        ],
      },
      'pet-owners': {
        heroKicker: '寵物家庭費用記帳',
        heroTitle: '毛孩的每一筆費用，都值得被記住。',
        heroSubtitle: '貓咪回診、狗狗疫苗、日常飼料——寵物費用很零碎，又很心疼。Futari 讓你把每筆支出關聯到你們的毛孩，清楚看見每一筆心意。',
        painPoints: [
          {
            heading: '「這個月在貓咪身上花了多少？」',
            body: '醫療費、疫苗、零食、玩具、美容分散在不同分類，要知道貓咪這個月花多少，得自己加總。把這些支出記在牠的名下，牠的頁面就直接顯示本月的數字；想回頭看更早的，用篩選器挑這隻，就只剩牠的支出。',
          },
          {
            heading: '「我付了大部分，對方記得嗎？」',
            body: '看診、買飼料，常常是同一個人先刷卡。每筆記下是誰付的、對方分多少，餘額就一直留著；想結清時記一筆結算，不必靠印象說「我好像出比較多」。',
          },
          {
            heading: '「多貓家庭的費用怎麼分開記？」',
            body: 'Futari 支援多個愛物——每隻貓、每隻狗都可以是一個獨立的記錄對象，醫療費直接關聯到對應的毛孩，不會混在一起。',
          },
        ],
        faq: [
          {
            question: '寵物費用記帳用什麼 app 比較好？',
            answer: 'Futari 是專為兩個人設計的帳本，支援把每筆支出關聯到你們共同照顧的寵物，讓醫療費、日常用品各自歸位。如果你們是兩個人一起養毛孩，Futari 是少數從設計上就考慮到這個情境的選擇。',
          },
          {
            question: '貓咪、狗狗的醫療費要怎麼記才清楚？',
            answer: '新增一隻寵物，填上名字和種類就能用。之後每次回診、買藥、洗澡美容，記帳時選這隻毛孩；想看牠的全部醫療費，打開牠的頁面，或在篩選器挑這隻就看得到。',
          },
          {
            question: '飼料、貓砂這種固定要買的，可以設成定期嗎？',
            answer: '可以。把每月會買的飼料設成定期支出，並選擇這隻毛孩；到了日期，首頁會出現一張待確認的卡片，金額沒變按「就這樣」，這次價格不同按「改一下」。不會在背景自動寫進帳本。',
          },
        ],
      },
      travel: {
        heroKicker: '旅行費用分攤',
        heroTitle: '這趟旅行，到底誰出了多少？',
        heroSubtitle: '訂房他付、計程車我付、行程中零碎消費——旅行最容易讓帳亂掉。Futari 旅行子帳本讓出遊支出跟日常帳分開，回來之後清清楚楚。',
        painPoints: [
          {
            heading: '「回國之後，根本算不清楚誰多付了多少。」',
            body: '旅行支出分散在訂房、交通、餐廳、伴手禮——沒有一個地方記，回來就只能憑記憶對帳。Futari 旅行子帳本讓每筆旅行費用即時記下來，回國馬上看見結算。',
          },
          {
            heading: '「旅行帳混在日常帳裡，月底完全看不懂。」',
            body: '旅行是特殊支出，不應該跟日常開銷混在一起。Futari 讓旅行帳獨立存在，平常看不干擾，想回顧就清楚。',
          },
          {
            heading: '「多幣別消費，換算起來很麻煩。」',
            body: 'Futari 旅行子帳本支援多幣別記帳，出國刷日幣、港幣都可以記，回來自動換算成主幣別，不用手動算匯率。',
          },
        ],
        faq: [
          {
            question: '旅行費用怎麼和另一半分攤比較清楚？',
            answer: '建議旅行期間用 Futari 旅行子帳本即時記帳——每筆消費記下是誰付的，回來之後直接看結算，不用在群組裡翻聊天記錄。',
          },
          {
            question: 'Futari 旅行子帳本支援多幣別嗎？',
            answer: '支援。旅行子帳本可以設定旅行主幣別，每筆費用記下原始金額，系統依匯率換算成主帳本幣別，方便結算。',
          },
          {
            question: '旅行結束後帳本會怎樣？',
            answer: '旅行結束後，這段旅行的帳本可以封存，裡面的費用也會摺回主帳本計入餘額。記錄永遠在，隨時可以回頭看。',
          },
        ],
      },
      roommates: {
        heroKicker: '同住費用分攤',
        heroTitle: '租屋同住，費用要怎麼記才不傷感情？',
        heroSubtitle: '房租、水電、網路、日常用品——同住費用零碎又頻繁。Futari 讓兩個人把帳放在同一個地方，不用靠記憶追誰欠誰。',
        painPoints: [
          {
            heading: '「上個月的電費到底誰付了、付多少？」',
            body: '同住費用最容易忘，因為每筆都不大，但累積起來差距不小。Futari 讓每筆費用即時記下來，月底不用再翻訊息對帳。',
          },
          {
            heading: '「房間大小不一樣，電費還要對半分嗎？」',
            body: '室友之間的分法常常不是對半：房間大的多出一點，整天在家的多分一點電費。Futari 可以按比例分，比例設好之後，之後的每一筆都能直接套用，不必每次重新心算。',
          },
          {
            heading: '「一方先墊，另一方記不清楚要還多少。」',
            body: 'Futari 的餘額功能讓你隨時看到目前誰多付了多少，不需要特別去問，也不需要靠記憶。',
          },
        ],
        faq: [
          {
            question: '室友分攤費用用什麼 app 比較好？',
            answer: 'Futari 是專為兩個人設計的帳本，支援多種分攤模式、即時同步，讓同住費用記得清楚、兩個人都看得到。不需要靠群組訊息追帳。',
          },
          {
            question: '同住費用怎麼記才不會出問題？',
            answer: '付款當下就記，並選好這筆怎麼分：房租按各自房間的比例，共用的日用品對半。誰先墊了，Futari 的餘額會記著；下次輪到誰付、還差多少，看餘額就知道。',
          },
          {
            question: '室友不是情侶，也能共用一本帳嗎？',
            answer: '可以。帳本固定是兩個人，邀請同住的室友加入就能一起記，不需要是伴侶。如果其中一位搬走、退出帳本，這段帳會留在過去的章節，隨時能翻回來看。',
          },
        ],
      },
      'monthly-bills': {
        heroKicker: '每月固定開銷記帳',
        heroTitle: '房租、水電、網路——每個月的固定帳，一起看才安心。',
        heroSubtitle: '固定支出最容易被忽略，因為感覺「都差不多」。Futari 讓兩個人把每月固定帳放在一起，清楚看見誰在負擔什麼。',
        painPoints: [
          {
            heading: '「這個月的網路費誰繳了？保險費呢？」',
            body: '固定支出通常由某一方固定繳，另一方感覺跟這些帳無關。Futari 讓每筆固定帳也進入共同帳本，兩個人都看得到。',
          },
          {
            heading: '「每個月固定多少錢出去，算過嗎？」',
            body: '把固定支出記下來才知道每個月的「底線」是多少。Futari 讓你清楚看見固定支出佔了多少，不被零碎消費遮住全局。',
          },
          {
            heading: '「某些帳是對方負擔的，但我不知道是多少。」',
            body: '兩個人的支出透明，才能真正平衡。Futari 讓所有帳——包括固定支出——都進入共同帳本，不再有「我不知道你付了什麼」。',
          },
        ],
        faq: [
          {
            question: '固定支出通常是同一個人在繳，怎麼讓另一個人也看到？',
            answer: '每筆固定帳都記上付款人，放進同一本帳。另一個人打開就能看到這個月誰繳了什麼，不用再問「網路費繳了沒」；之後想回頭看，也能在篩選器依分類或付款人挑出來。',
          },
          {
            question: 'Futari 有定期支出提醒功能嗎？',
            answer: '有。把房租、網路費、保險費設成定期支出，週期可以是每月、每季、每半年或每年；到了日期，首頁會出現待確認的卡片，確認後才記進帳本，固定帳不會被忘記。',
          },
          {
            question: '固定支出每個月金額不一樣，怎麼辦？',
            answer: '水電、電話費這類每期金額會變的帳，照樣可以設成定期支出。到期的卡片上按「改一下」，填入這期實際的金額；這期沒有這筆，就按「跳過」。',
          },
        ],
      },
      'big-purchases': {
        heroKicker: '大筆支出計畫',
        heroTitle: '這筆大的，要怎麼和對方一起記清楚？',
        heroSubtitle: '換車、旅遊基金、新家電——大筆支出不是日常，但影響大。Futari 讓每項重要花費有地方安放，兩個人都清楚這筆錢怎麼來的。',
        painPoints: [
          {
            heading: '「這台車的費用到底花了多少？」',
            body: '購車金、保險、牌照稅、保養——車的費用分散在不同時間點，很難有全局感。Futari 讓每筆車輛相關費用關聯到你們的愛車，一篩就出來。',
          },
          {
            heading: '「大筆支出混在日常帳裡，月報看起來很奇怪。」',
            body: '旅遊基金、換機、添購家電——這些不是每月固定，放在日常帳裡會讓數字失真。Futari 支援分類與備注，讓大筆支出有脈絡可循。',
          },
          {
            heading: '「這筆是我出的，但後來算起來好像不公平。」',
            body: '大筆支出最容易讓其中一個人覺得吃虧。每一筆記下付款人和分法，餘額跟著更新，兩個人直接看數字，不必回頭翻是誰先刷的卡。',
          },
        ],
        faq: [
          {
            question: '大筆支出要怎麼和伴侶一起規劃記帳？',
            answer: '先說好分法再記：一人全付、對半或按比例都可以。付款當天記下金額、付款人和分法，另一個人馬上看得到；事後想改分法，修改那一筆，餘額會跟著重算。',
          },
          {
            question: '購車費用怎麼在 Futari 記？',
            answer: '把車子建成一個愛物，購車金、保險、保養、加油都記在這輛車下面。車輛有加油紀錄，油耗與油費看得到；車輛頁面也會顯示本月和這個章節的花費。',
          },
          {
            question: '一個人先付了大額，之後怎麼還？',
            answer: '先付的人記成付款人，並選擇由對方負擔的分法，餘額就會顯示對方欠多少。要還的時候記一筆結算，餘額會跟著減少或歸零。',
          },
        ],
      },
      dining: {
        heroKicker: '外食費用記帳',
        heroTitle: '吃飯的帳，最容易不知不覺多出來。',
        heroSubtitle: '每天外食、外送、咖啡、聚餐——飲食開銷很分散，很容易月底才發現多了很多。Futari 讓兩個人把吃飯的帳一起記清楚。',
        painPoints: [
          {
            heading: '「這個月外食花了多少？我根本沒概念。」',
            body: '外食費用每筆不大，但累積起來驚人。Futari 讓每筆飲食支出記下來分類，月底不用猜，看一眼就知道這個月吃了多少。',
          },
          {
            heading: '「吃飯有時候對半，有時候輪流，算不清楚。」',
            body: 'Futari 支援多種分攤方式，每筆記帳時選好怎麼分，不管是對半還是這頓你的，餘額都自動計算。',
          },
          {
            heading: '「我們的飲食消費是不是太多了？」',
            body: '看不到就無法調整。Futari 讓飲食支出被看見，不是為了評判，而是讓兩個人對「現在的狀態」有共同的認識。',
          },
        ],
        faq: [
          {
            question: '每天外食的小額支出，怎麼記才不麻煩？',
            answer: '吃完當下記一筆：金額、誰付、這頓怎麼分。輪流請客的，就選由付款人全額負擔；各付一半的，選對半。月底篩選飲食類別，就能看到這個月累計花了多少。',
          },
          {
            question: '外送費用可以在 Futari 記嗎？',
            answer: '可以。Futari 的餐飲分類涵蓋各種飲食支出，外送、外帶、內用都可以記，分類後清楚看見飲食開銷的全貌。',
          },
          {
            question: '想知道外食是不是花太多，Futari 會提醒嗎？',
            answer: '不會。日常的帳不設預算上限，也不會跳出超支提醒，只把飲食類這個月的金額列出來；要不要調整，由你們兩個人討論。',
          },
        ],
      },
      parenting: {
        heroKicker: '育兒費用記帳',
        heroTitle: '每一筆為寶貝花的錢，都值得被記下來。',
        heroSubtitle: '奶粉、尿布、回診、早療——育兒費用比想像中多，也比想像中零碎。Futari 讓兩個人把所有育兒開銷放在一起，清楚看見照顧這個孩子花了什麼。',
        painPoints: [
          {
            heading: '「這個月在孩子身上花了多少？我要想一下。」',
            body: '醫療費、食品、衣物、課程——育兒支出分散在各個類別，很難有整體感。把每筆支出記在孩子名下，孩子的頁面會顯示本月的花費；想回頭看更早的，用篩選器挑這個孩子，就只剩孩子的支出。',
          },
          {
            heading: '「帶孩子看診都是我付的，對方記得嗎？」',
            body: '育兒費用常由某一方先墊，另一方感覺不到重量。Futari 讓每筆育兒帳都進入共同帳本，兩個人都即時看到，不需要特別說明。',
          },
          {
            heading: '「有兩個孩子，費用要分開記。」',
            body: '每個孩子各建一個，奶粉、學費、看診分別記在各自名下；兩個孩子的數字不會加在一起，老大和老二各花多少一目了然。',
          },
        ],
        faq: [
          {
            question: '孩子的花費，兩個人怎麼一起記比較不亂？',
            answer: '新增孩子之後，記帳時選這個孩子，兩個人都會即時看到。分法每筆自己選：對半、按比例，或由出錢的人全額負擔，不必等到月底才對帳。',
          },
          {
            question: '嬰幼兒費用種類很多，Futari 可以分類嗎？',
            answer: 'Futari 有豐富的支出分類，育兒相關費用可以用醫療、餐飲、購物等分類歸類，每筆也可以關聯到孩子，雙重維度讓費用清晰。',
          },
          {
            question: '孩子的資料，Futari 會怎麼保存？',
            answer: '帳本只對你們兩人的帳號開放，連線以 HTTPS 加密；孩子的本名、身分證字號這類機敏欄位，會另外加密才存進資料庫。',
          },
        ],
      },
      'aa-split': {
        heroKicker: 'AA 制雙人記帳',
        heroTitle: 'AA 制沒問題，記清楚才是關鍵。',
        heroSubtitle: '對半分、輪流付、按比例——不管你們用哪種方式，Futari 都能記下來、自動算清楚。',
        painPoints: [
          {
            heading: '「我們說好 AA，但每次結帳都不知道誰欠誰多少。」',
            body: 'AA 制最難的不是決定分法，而是記得住。當下記一筆付款人和分法，餘額就往上累計，兩個人隨時看得到「現在差多少」。',
          },
          {
            heading: '「這頓我付，下頓你付——但次數和金額不一樣。」',
            body: '輪流付帳看起來公平，但金額差異會累積。Futari 讓每筆記帳都有分攤記錄，就算輪流付，餘額也清楚反映實際差距。',
          },
          {
            heading: '「AA 制之外，有些帳是某一方固定負擔的。」',
            body: 'Futari 支援多種分攤模式，同一個帳本裡可以有的帳對半、有的帳全額由某人負擔，不需要另開帳本。',
          },
        ],
        faq: [
          {
            question: 'AA 制記帳用什麼 app 比較好？',
            answer: 'Futari 是專為兩個人設計的帳本，支援 AA 對半、按比例、全額等多種分攤模式，餘額自動計算，清楚知道目前誰欠誰多少，不需要靠記憶或群組訊息追帳。',
          },
          {
            question: '輪流付帳要怎麼在 Futari 記？',
            answer: '誰付就記誰是付款人，分法選對半，輪到對方付的那頓也一樣。次數相同、金額不同的時候，餘額會算出差距，想結清就記一筆結算。',
          },
          {
            question: '朋友一起的 AA 聚餐，也能記嗎？',
            answer: '可以。兩個人之間的 AA 記在主帳本；多人聚餐可以開一個「出遊」，把連結丟到群組，朋友不用下載就能加入記帳，結束時會算出誰該轉給誰，筆數最多是人數減一。',
          },
        ],
      },
    },
  },

  featureOuting: {
    heroKicker: '出遊',
    heroTitle: '這次出去玩的帳，大家一起記',
    heroSubtitle: '開一個出遊，把連結丟到群組。朋友點開、選自己的名字就能記，不用下載 App，也不用註冊。',
    ctaLabel: '用 Futari 開一個出遊',
    howLink: '看怎麼運作',
    breadcrumbLabel: '出遊分帳',
    howHeading: '從一個連結開始',
    howToStepName: '步驟 {n}',
    answerQuestion: '出遊分帳，怎麼做才不用每個人都裝 App？',
    answer: '在 Futari 開一個出遊，把連結丟到群組。朋友用手機瀏覽器點開、選自己的名字，就能記下自己付的錢，不用下載，也不用註冊。每筆支出照分到的人數平分；要結清時，Futari 列出誰該轉給誰，最多只要「人數減一」筆。',
    example: {
      heading: '一次出遊分帳的例子',
      intro: '{outing}：{count} 個人、{expenses} 筆支出，每筆都由全部的人平分。',
      cols: { item: '支出', paidBy: '誰付', amount: '金額' },
      total: '合計 {total}，每人約分攤 {share}。',
      settleLead: '結清時，Futari 列出這 {n} 筆轉帳：',
      outcome: '轉完之後，每個人實際花的都差不多是 {share}。',
    },
    steps: [
      { title: '開一個出遊', body: '在 Futari 的「旅行」頁點「出遊」那一列，開一個出遊，取個名字就好。你和伴侶會自動在裡面。' },
      { title: '把連結丟到群組', body: '複製出遊的連結，貼到 LINE 或任何聊天群組。' },
      { title: '朋友選自己的名字', body: '朋友在手機瀏覽器點開連結，選自己的名字，或加上自己。不用下載、不用註冊。' },
      { title: '誰付的都記下來，最後一次算清', body: '每筆選誰付、分給哪些人，系統平分。要結清時，列出誰該轉給誰，最多只要「人數減一」筆。' },
    ],
    walkthrough: { stepsLabel: '四個步驟', pause: '暫停', play: '播放' },
    mock: {
      nameFieldLabel: '出遊名稱',
      chatMessage: '這次的帳記這裡',
      linkChip: '出遊連結',
      claimed: '已認領',
      expensesTitle: '支出',
      settleTitle: '誰付給誰',
      paidBy: '{name} 付',
      splitEvenly: '四人平分',
    },
    scenariosHeading: '這些時候用得上',
    scenarios: [
      { title: '週末露營，大家輪流付', body: '營地費你先刷、烤肉料阿哲買、油錢小安出。各自記下，回程車上就知道誰該轉給誰。' },
      { title: '慶生聚餐，壽星不用出', body: '這一筆只分給壽星以外的人，系統照人數平分，不用再按計算機。' },
      { title: '兩對情侶一起出去', body: '四個人一起記，朋友的帳在出遊裡結清；你們倆之間的，回到你們自己的帳本。' },
      { title: '半路才加入的朋友', body: '晚到的人點同一個連結加上自己，之後的支出再分給他就好。' },
    ],
    foldHeading: '出遊結束之後',
    foldBody: '朋友的帳在出遊裡結清。出遊結束時，你們倆之間的帳會變成一筆結算回到你們的帳本，只影響誰欠誰，不算進你們的支出統計。結束的出遊還打得開，只是不能再改。',
    fold: { ledger: '你們的帳本', chip: '一筆結算' },
    friendsHeading: '如果你是被邀請的朋友',
    friends: [
      '點開連結，選自己的名字就能記，不用下載、不用註冊。',
      '拿到連結的人都能加入、一起記，所以只丟給一起出遊的人。',
      '這支手機的瀏覽器會記得你是誰。換了手機或清掉瀏覽器資料，請開出遊的人幫你把名字釋放，再選一次。',
      '想之後也找得到這次出遊，可以登入 Futari；不登入也能繼續記。',
    ],
    faqHeading: '常見問題',
    faq: [
      { question: '朋友一定要下載 App 嗎？', answer: '不用。朋友在手機瀏覽器點開連結、選自己的名字就能記，也不用註冊。' },
      { question: '一次出遊最多幾個人？', answer: '最多 20 人。' },
      { question: '可以用不同幣別記嗎？', answer: '一次出遊只用一種幣別，跟著你們帳本的基準幣別。' },
      { question: '可以照比例或自訂金額分嗎？', answer: '目前每筆都是平分，可以選要分給哪些人。' },
      { question: '連結傳錯群組怎麼辦？', answer: '你們可以重設連結，舊連結會立刻失效。' },
      { question: '出遊結束後還看得到嗎？', answer: '看得到，大家都還能打開，只是不能再修改。' },
    ],
    closingHeading: '下次出去玩，先開一個出遊',
    crossLink: {
      name: '出遊分帳，跟朋友一起記',
      description: '丟一個連結，朋友不用下載就能一起記這次的帳。',
      cta: '看出遊怎麼用',
    },
    entries: {
      shareLink: '第一次用 Futari？看看出遊怎麼運作',
      emptyLink: '看看出遊怎麼用',
    },
  },

  featureShortcuts: {
    referenceHeading: "其他做法與參考",
    heroKicker: '捷徑記帳',
    heroTitle: '付完款，讓 iPhone 把「新增紀錄」打開',
    heroSubtitle: "金額、分類和描述先填好，你看過再按儲存。",
    breadcrumbLabel: '捷徑記帳',
    howToStepName: '步驟 {n}',
    answerQuestion: 'Apple Pay 或 LINE Pay 付款後，怎麼快速記到 Futari？',
    answer: "用 iPhone 的「捷徑」App，其他裝置不適用。付款後它打開填好的「新增紀錄」，你按儲存才會記下。Futari 不連結付款帳戶，也不讀付款資料。",
    vars: {
      amount: '金額',
      merchant: '商家',
    },
    flow: {
      stepsLabel: '三個步驟',
      steps: ['付款完成', 'iPhone 打開「新增紀錄」，內容已填好', '你看過，再按儲存'],
      sampleMerchant: '街角咖啡',
    },
    applePay: {
      heading: 'Apple Pay：刷完卡就跳出「新增紀錄」',
      intro: "前提：iPhone 要 iOS 17 以上，Futari iOS App 1.9.0 以上並已登入。",
      steps: [
        {
          legacy: {
            summary: "iOS 26 或更早的做法",
            body: "畫面不同：到「自動化」點 ＋ 選「錢包」，同一個畫面選「立即執行」，點「下一步」，再選「新增空白自動化」。新版的兩個開關維持原樣，付款後才會直接執行，不用先點通知。",
          },
          title: '新增「錢包」自動化',
          body: "打開「捷徑」App，點 ＋ 新增捷徑，再點「編輯」。在動作的分類選「自動化操作」→「錢包」。在「感應〔任何卡片〕時」卡片點「任何卡片」選要記的卡片，其他不用改。「自動化操作」保持開啟、「通知」保持關閉。",
          art: { kind: 'wallet', path: '自動化操作 → 錢包', heading: '感應〔任何卡片〕時', option: '任何卡片', toggles: ['自動化操作', '通知'] },
        },
        {
          title: '加入「Futari 記一筆」動作',
          body: "在同一個畫面下方的搜尋欄搜尋 Futari，加入「Futari 記一筆」。",
          art: { kind: 'action', search: 'Futari', action: 'Futari 記一筆' },
        },
        {
          title: '設定金額與備註，分類留空',
          body: "點「金額」選「捷徑輸入」，再點它，把「類型」從「文字」改成「交易」，選「數量」。「備註」也選「捷徑輸入」，「類型」改成「交易」，選「商家」。「分類」留空，存之前都能改。最上面多出的「從…接收」卡片不用改。",
          art: { kind: 'fields', amount: '金額 → 捷徑輸入 › 交易 › 數量', note: '備註 → 捷徑輸入 › 交易 › 商家', category: '分類' },
        },
      ],
      foreignNote: "外幣提醒：付外幣時帶入的是外幣金額，Futari 會當成帳本主幣別。請在「新增紀錄」改成實際金額。",
      artNote: '示意圖，實際畫面會依 iOS 版本而不同。',
    },
    applePayUrl: {
      heading: '備用：還不能使用動作時，用網址打開',
      intro: "Futari App 還沒到 1.9.0 時（iPhone 一樣要 iOS 17 以上），用這五步。上面的動作會自己取整數，備註也不用 URL 編碼；用網址時要自己做。",
      steps: [
        {
          title: '新增「錢包」自動化',
          body: "同上方第 1 步。",
        },
        {
          title: '把金額取整數（建議）',
          body: "建議加上：加「取整數」動作（將〔捷徑輸入〕取整數到〔整數〕），點「捷徑輸入」，「類型」改成「交易」，選「數量」（iOS 把錢包的金額叫「數量」）。金額帶小數（例如 120.00）時，Futari 會讓金額欄空白。",
        },
        {
          title: '把商家名稱做 URL 編碼',
          body: "加「URL 編碼」動作，輸入選「捷徑輸入」，「類型」改成「交易」，選「商家」。不編碼時，中文和空白會讓網址斷掉，描述空白或只剩一半。不想帶描述就跳過，並拿掉網址裡的 &note=…。",
        },
        {
          title: '用「文字」組出網址',
          body: "加「文字」動作，貼上下面的網址，把 [金額] 換成第 2 步的結果、[商家] 換成第 3 步的結果（沒做第 2 步，就換成「捷徑輸入」，「類型」改成「交易」，選「數量」）。分類不用寫。",
        },
        {
          title: '打開 URL',
          body: "加「打開 URL」動作，輸入選上一步的文字。之後每次用 Apple Pay 付款都會跳出「新增紀錄」，確認後按儲存。",
        },
      ],
      urlLabel: '網址（App）',
    },
    linePay: {
      heading: 'LINE Pay：用「付款完成」的通知觸發',
      intro: "LINE Pay 沒有交易自動化，但付款完成時 LINE 會送通知，捷徑可以拿它當觸發條件。",
      noteVar: '描述',
      steps: [
        {
          title: '新增通知自動化',
          body: '「捷徑」→「自動化」→ 新增「通知」。App 選 LINE，名稱包含「LINE錢包」，訊息包含「付款完成」，執行方式選「立即執行」。',
          art: { kind: 'notify', rows: ['App：LINE', '名稱包含：LINE錢包', '訊息包含：付款完成', '立即執行'], hot: 2 },
        },
        {
          title: '只取出數字金額',
          body: "用裝置端模型從通知內文取出付款金額，只輸出數字（例如 120，不帶「元」或「NT$」），結果命名為「金額」。這一步需要支援 Apple Intelligence 的 iPhone。",
        },
        {
          title: '準備描述（可選）',
          body: "加「文字」動作，內容例如 LINE Pay，再接「URL 編碼」動作，結果命名為「描述」。不想帶就跳過，並拿掉網址裡的 &note=…。",
        },
        {
          title: '組出網址並打開',
          body: "加「文字」動作，貼上下面的網址，把 [金額]、[描述] 換成上面的結果，再加「打開 URL」動作，輸入選這段文字。",
        },
      ],
    },
    web: {
      heading: '沒有裝 App：用網頁網址',
      body: "沒裝 App、用瀏覽器或「加到主畫面」時，把網址換成下面這條，「打開 URL」會在 Safari 打開。要先在 Safari 登入。# 後面的內容只留在瀏覽器，不會送到伺服器。",
      urlLabel: '網址（網頁）',
    },
    params: {
      heading: '網址可以帶哪些值',
      intro: "三個參數都可以省略。某個值不合格時，只有那一格不帶入。",
      cols: {
        param: '參數',
        rule: '規則',
        fallback: '不合格時',
      },
      rows: [
        {
          param: 'amount',
          rule: "1 到 9,999,999 的正整數。可以有千分位逗號（1,200）或全形數字；小數、負數、1e5 這類寫法都不收。",
          fallback: "金額空白，自己輸入",
        },
        {
          param: 'category',
          rule: "下表的 id，全小寫、完全一樣。只在第一次記這個商家時採用。",
          fallback: "記過的商家用上次的分類，沒記過用「飲食」",
        },
        {
          param: 'note',
          rule: "變成「描述」，最多 100 個字。",
          fallback: "描述空白，儲存前自己填",
        },
      ],
      categoriesHeading: '分類 id',
      catCols: {
        id: 'id',
        name: '顯示',
      },
      fixedNote: "網址只能帶這三個值。日期（今天）、誰付的（你）、分攤方式與幣別照「新增紀錄」的預設，寫了也不採用。也不會自動歸到進行中的旅行，要歸到旅行請在畫面上選。",
    },
    whenNot: {
      heading: '什麼時候不會跳出來',
      intro: "捷徑只負責打開。這三種情況 Futari 會安靜略過：",
      items: [
        "另一個視窗開著（例如正在改某一筆）：內容不會被動到。關掉視窗再跑一次。",
        "正在看過去的章節：過去章節是唯讀的，先切回目前的章節。",
        "還沒登入：登入後會停在首頁，填好的內容不會留著，再跑一次捷徑。",
      ],
    },
    trouble: {
      heading: '常見狀況',
      cols: {
        symptom: '狀況',
        cause: '原因',
      },
      rows: [
        {
          symptom: '找不到「Futari 記一筆」動作',
          cause: "把 iOS 更新到 17 以上、Futari iOS App 更新到 1.9.0 以上，再打開 Futari 一次。",
        },
        {
          symptom: '網址備用做法：跳出來了，但金額是空的',
          cause: "金額不是整數。通常是少了「取整數」，或帶了「元」「NT$」。",
        },
        {
          symptom: '網址備用做法：描述空白或只有一半',
          cause: "商家名稱沒有先做「URL 編碼」。",
        },
        {
          symptom: '網址備用做法：分類不是我網址裡寫的',
          cause: "記過的商家用上次的分類。第一次記的商家，id 拼錯或用了大寫會用「飲食」。",
        },
      ],
    },
  },

  errors: {
    actions: {
      group_not_found: '找不到家計簿',
      payer_not_in_group: '付款人不在家計簿內',
      payer_not_in_trip_ledger: '付款人不在帳本中',
      recipient_not_in_group: '收入歸屬已離開這本帳本，請重新選擇。',
      record_not_found: '找不到該筆紀錄',
      record_deleted_or_missing: '紀錄已被刪除或不存在',
      amount_not_positive: '金額需大於 0',
      amount_invalid: '金額需為整數',
      amount_too_large: '金額過大',
      outing_not_found: '找不到這次出遊',
      outing_not_active: '這次出遊已經結束',
      outing_epoch_closed: '這次出遊在過去的章節裡，只能結束',
      outing_participant_not_found: '找不到這位參與者',
      outing_participant_limit: '一次出遊最多 20 人',
      group_full: '這本帳本已經有兩位成員',
      inviter_not_member: '你已經不在這本帳本裡',
      invite_conflict: '邀請連結剛有變動，請再試一次',
      outing_name_empty: '出遊名稱為空',
      outing_name_too_long: '出遊名稱最長 100 字',
      outing_participant_name_empty: '名字為空',
      outing_participant_name_too_long: '名字最長 40 字',
      outing_share_empty: '至少選一位分攤的人',
      outing_settlement_same_party: '付款人與收款人不可相同',
      outing_description_too_long: '說明最長 100 字',
      outing_currency_changed: '這次出遊的幣別和帳本目前的基準幣別不一致，所以不能折回主帳本。',
      outing_admin_only: '只有開這次出遊的帳本成員可以這樣做',
      outing_viewing_past_chapter: '過去的章節只能查看，不能修改。回上一頁再重新打開，畫面會只顯示可以用的操作。',
      outing_expense_not_found: '找不到這筆支出',
      outing_settlement_not_found: '找不到這筆還款',
      outing_link_invalid: '這個連結已失效，請向開局的人要新連結',
      outing_slot_taken: '這個名字已經有人認領了。如果是你，請開局的人幫你釋放',
      outing_slot_bound: '這個名字已綁定帳號，不能釋放',
      outing_already_joined: '你已經在這次出遊裡了',
      leave_active_outing: '請先結束出遊再離開章節',
      category_empty: '分類為空',
      category_invalid: '分類不在可選清單內',
      split_ratio_required: '依比例分需要指定比例',
      split_ratio_out_of_range: '比例需在 0–100 之間',
      split_ratio_not_applicable: 'split_ratio 僅適用於依比例分',
      split_ratio_invalid: '分攤比例必須為 1–99 的整數',
      split_type_invalid: '分攤方式無效',
      profile_not_found: '找不到個人資料',
      display_name_reserved: '這個名字是系統保留的，請換一個名字',
      fx_rate_not_set: '未設定 {from} → {to} 匯率',
      fx_rate_not_positive: '匯率必須是正數',
      currency_unsupported: '不支援的幣別',
      currency_pair_same: '來源與目標幣別不能相同',
      base_currency_locked: '當前章節已有紀錄、不可修改主體幣別',
      current_epoch_not_found: '找不到當前章節',
      leave_active_trip: '請先結束旅行再離開章節',
      trip_not_found: '找不到旅行',
      trip_missing: '旅行不存在',
      active_trip_not_found: '找不到進行中的旅行',
      trip_ended: '旅行已結束，無法修改紀錄',
      trip_rate_missing: '旅行匯率缺少 {currency}',
      trip_name_empty: '旅行名稱為空',
      trip_name_too_long: '旅行名稱過長',
      trip_in_past_epoch: '不可建在過去章節',
      trip_move_to_past_epoch: '不可移動至過去章節',
      trip_end_before_start: '結束日期不可早於起始日',
      income_not_found: '找不到該筆收入',
      recurring_rule_not_found: '找不到該定期規則',
      pending_expense_not_found: '待確認支出已被處理或找不到',
      pending_expense_handled_elsewhere: '待確認支出已被其他裝置處理',
      pending_former_member: '這張卡片的付款人已離開這本帳本，請先改一下再確認。',
      rule_payer_not_member: '這條規則的付款人已離開這本帳本，請先修改再恢復。',
      rule_recipient_not_member: '這條規則的收入歸屬已離開這本帳本，請先修改再恢復。',
      recurring_ends_before_start: '結束日期不能早於開始日期',
      pending_income_not_found: '待確認收入已被處理或找不到',
      pending_income_handled_elsewhere: '待確認收入已被其他裝置處理',
      shortcut_pending_handled_elsewhere: '這張待確認已在其他裝置處理或已過期',
      shortcut_pending_needs_note: '這張待確認沒有描述，請先編輯再記下',
      shortcut_pending_invalid: '內容無法記下，請檢查金額與日期',
      review_month_locked: '這個月的留言已鎖定，無法再修改',
      review_message_locked: '留言已鎖定，無法再修改',
      asset_not_found: '找不到該資產',
      aibutsu_not_found: '找不到該愛物',
      linked_asset_not_in_group: '關聯資產不在家計簿內',
      linked_asset_deleted: '關聯資產已刪除',
      linked_vehicle_invalid: '無效的關聯車輛',
      primary_user_not_in_group: '主要使用人不在家計簿內',
      plate_empty: '車牌不能為空',
      field_not_filled: '尚未填寫此欄位',
      template_unknown: '未知的模板',
      policy_not_found: '找不到該保單',
      policy_expiry_unset: '保單尚未設定到期日',
      policyholder_not_member: '要保人必須是 group 成員',
      insured_not_member: '被保人必須是 group 成員',
      policyholder_required: '請選擇要保人',
      insured_child_invalid: '無效的被保小孩',
      fuel_log_deleted_or_missing: '加油記錄已刪除或不存在',
      fuel_transaction_not_found: '找不到該筆加油交易',
      import_source_unsupported: '未支援的匯入來源：{source}',
      import_row_invalid_type: '第 {row} 筆：交易類型不正確',
      import_row_invalid_amount: '第 {row} 筆：金額不正確',
      import_row_invalid_split_type: '第 {row} 筆：分攤方式不正確',
      import_row_invalid_payer: '第 {row} 筆：付款人不正確',
      import_row_invalid_split_ratio: '第 {row} 筆：依比例分需要 0–100 的比例',
      import_row_incomplete_fx: '第 {row} 筆：外幣資訊不完整',
      import_row_invalid_date: '第 {row} 筆：日期不正確',
      import_filename_invalid: '檔名不正確',
      import_total_invalid: '總筆數不正確',
      import_empty: '沒有可匯入的資料',
      import_batch_create_failed: '建立匯入紀錄失敗',
      import_batch_id_invalid: '批次 ID 不正確',
      import_batch_not_found: '找不到匯入紀錄',
      import_rollback_forbidden: '無權限復原這次匯入',
      import_rollback_expired: '超過 24 小時，這批不能復原了',
      import_rollback_chapter_closed: '帳本已進入新章節，這批不能復原了',
      import_already_rolled_back: '這次匯入已經復原過',
      invoice_mof_code_invalid: '條碼或驗證碼有誤，請確認',
      invoice_mof_unavailable: '服務暫時無法使用，稍後再試',
      invoice_mof_verify_failed: '驗證失敗（{code}）',
      invoice_barcode_already_bound: '此條碼已綁定',
      invoice_nickname_too_long: '暱稱最長 16 字',
      invoice_carrier_not_found: '找不到該載具',
      quiz_answers_malformed: '答案格式錯誤',
      quiz_answers_incomplete: '要一次答完 3 題',
      quiz_question_out_of_range: '題目不在這次的範圍內',
      quiz_choice_out_of_range: '選項不在這題的範圍內',
      quiz_question_duplicate: '同一題不要重複作答',
    },
  },
}
