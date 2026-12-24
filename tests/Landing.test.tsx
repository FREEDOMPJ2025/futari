import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, within } from '@testing-library/react'

vi.mock('@/lib/analytics/track', () => ({ track: vi.fn() }))

const getSession = vi.fn()
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { getSession } }),
}))

// jsdom has no real matchMedia; LandingStandaloneRedirect's isStandalone()
// check (lib/install-guide.ts) needs it to exist at all.
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
}))

import { Landing } from '@/app/[locale]/_landing/Landing'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { zhCN } from '@/lib/i18n/locales/zh-CN'
import { en } from '@/lib/i18n/locales/en'
import { ja } from '@/lib/i18n/locales/ja'

const renderLanding = (locale: 'zh-TW' | 'zh-CN' | 'en' | 'ja' = 'zh-TW', messages = zhTW) =>
  render(
    <Landing
      t={messages.landing}
      signInHref={`/${locale}/sign-in`}
      dashboardHref="/dashboard"
      locale={locale}
      showLaunchBanner
      checkingLabel={zhTW.signIn.signingIn}
      useCaseHrefs={{
        cohabitation: '/zh-TW/use-case/cohabitation',
        newlyweds: '/zh-TW/use-case/newlyweds',
        petOwners: '/zh-TW/use-case/pet-owners',
        hub: '/zh-TW/use-case',
      }}
      migrateHrefs={{
        honeydue: '/zh-TW/migrate/honeydue',
        spendee: '/zh-TW/migrate/spendee',
        cwmoney: '/zh-TW/migrate/cwmoney',
        hub: '/zh-TW/migrate',
      }}
      featureOutingHref="/zh-TW/features/outing"
      legalLinks={{
        termsHref: '/zh-TW/terms',
        termsLabel: '服務條款',
        privacyHref: '/zh-TW/privacy',
        privacyLabel: '隱私權政策',
      }}
    />,
  )

// Approved four-locale copy from Aria's A3 handoff.
const heroCopy = [
  ['zh-TW', zhTW, '建立帳本', {
    wordmark: 'Futari',
    signIn: '登入',
    signInAria: '已有帳號，登入',
    titleLine1: '兩個人一起記，',
    titleLine2: '誰先付不用算',
    subtitle: '各自記下先付的那筆，共同帳本會算好誰欠誰多少。',
    ledgerAria: '共同帳本示意',
    ledgerTitle: '我們的帳本',
    ledgerSplit: '兩人平分',
    payments: [
      { avatar: '安', item: '晚餐', payer: '小安先付' },
      { avatar: '宏', item: '日用品', payer: '阿宏先付' },
    ],
    balanceLabel: '目前餘額',
    balanceSentence: '阿宏欠小安',
    sampleNote: '示意帳目',
  }],
  ['zh-CN', zhCN, '创建账本', {
    wordmark: 'Futari',
    signIn: '登录',
    signInAria: '已有账号，登录',
    titleLine1: '两个人一起记，',
    titleLine2: '谁先付不用算',
    subtitle: '各自记下先付的那笔，共同账本会算好谁欠谁多少。',
    ledgerAria: '共同账本示意',
    ledgerTitle: '我们的账本',
    ledgerSplit: '两人平分',
    payments: [
      { avatar: '安', item: '晚餐', payer: '小安先付' },
      { avatar: '宏', item: '日用品', payer: '阿宏先付' },
    ],
    balanceLabel: '当前余额',
    balanceSentence: '阿宏欠小安',
    sampleNote: '示意账目',
  }],
  ['en', en, 'Create ledger', {
    wordmark: 'Futari',
    signIn: 'Sign in',
    signInAria: 'I already have an account, sign in',
    titleLine1: 'Log it together,',
    titleLine2: 'forget who paid first',
    subtitle: 'Each of you logs what you paid for, and the shared ledger works out who owes whom.',
    ledgerAria: 'Shared ledger sample',
    ledgerTitle: 'Our ledger',
    ledgerSplit: 'Split evenly',
    payments: [
      { avatar: 'A', item: 'Dinner', payer: 'Paid by An' },
      { avatar: 'H', item: 'Household', payer: 'Paid by Hiro' },
    ],
    balanceLabel: 'Balance',
    balanceSentence: 'Hiro owes An',
    sampleNote: 'Sample entries',
  }],
  ['ja', ja, '家計簿を作成', {
    wordmark: 'Futari',
    signIn: 'サインイン',
    signInAria: 'アカウントをお持ちの方はサインイン',
    titleLine1: 'ふたりで記録、',
    titleLine2: '計算はおまかせ',
    subtitle: '立て替えた分を記録。誰にいくら返すかは自動で計算。',
    ledgerAria: '共有家計簿のサンプル',
    ledgerTitle: 'ふたりの家計簿',
    ledgerSplit: '折半',
    payments: [
      { avatar: 'ア', item: '夕食', payer: 'アンが支払い' },
      { avatar: 'ヒ', item: '日用品', payer: 'ヒロが支払い' },
    ],
    balanceLabel: '差額',
    balanceSentence: 'ヒロはアンに借りています',
    sampleNote: 'サンプルの記録',
  }],
] as const

describe('Landing — A3 hero', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getSession.mockReturnValue(new Promise(() => {}))
  })

  it.each(heroCopy)('renders the approved %s copy and sign-in entry', (locale, messages, cta, copy) => {
    expect(messages.landing.heroA3).toEqual(copy)
    expect(messages.landing.cta).toBe(cta)

    const { container } = renderLanding(locale, messages)
    const hero = container.querySelector<HTMLElement>('#landing-hero')!
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    expect(within(hero).getByRole('heading', { level: 1 }))
      .toHaveAccessibleName(`${copy.titleLine1} ${copy.titleLine2}`)
    const header = container.querySelector<HTMLElement>('.landing-a3-header')!
    expect(within(header).getByText(copy.wordmark)).toBeInTheDocument()
    const signIn = within(header).getByRole('link', { name: copy.signInAria })
    expect(signIn).toHaveTextContent(copy.signIn)
    expect(signIn).toHaveAttribute('href', `/${locale}/sign-in?from=landing`)
    const primary = within(hero).getByRole('link', { name: cta })
    expect(primary).toHaveAttribute('href', `/${locale}/sign-in?from=landing`)
    expect(signIn.compareDocumentPosition(primary) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(hero).getByText(copy.subtitle)).toBeInTheDocument()

    const ledger = within(screen.getByRole('region', { name: copy.ledgerAria }))
    expect(ledger.getByRole('heading', { level: 2, name: copy.ledgerTitle })).toBeInTheDocument()
    expect(ledger.getByText(copy.ledgerSplit)).toBeInTheDocument()
    const payments = ledger.getAllByRole('listitem')
    expect(payments).toHaveLength(2)
    copy.payments.forEach(({ avatar, item, payer }, index) => {
      const payment = within(payments[index])
      expect(payment.getByText(avatar)).toHaveAttribute('aria-hidden', 'true')
      expect(payment.getByText(item)).toBeInTheDocument()
      expect(payment.getByText(payer)).toBeInTheDocument()
      expect(payment.getByText(['NT$680', 'NT$320'][index])).toBeInTheDocument()
    })
    expect(ledger.getByText(copy.balanceLabel)).toBeInTheDocument()
    expect(ledger.getByText(copy.balanceSentence)).toBeInTheDocument()
    expect(ledger.getByText('NT$180')).toBeInTheDocument()
    expect(within(hero).getByText(copy.sampleNote)).toBeInTheDocument()
  })

  it('keeps the mobile hint directly under the primary CTA', () => {
    renderLanding()
    const primary = screen.getByRole('link', { name: zhTW.landing.cta })
    const hint = screen.getByText(zhTW.landing.ctaHint)
    expect(primary.nextElementSibling).toBe(hint)
    expect(hint).toHaveClass('md:hidden')
    expect(screen.queryByText(/不需註冊/)).not.toBeInTheDocument()
  })
})

describe('Landing — device-dependent primary CTA (#1413)', () => {
  const IPHONE_UA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  const ANDROID_UA =
    'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

  beforeEach(() => {
    vi.clearAllMocks()
    getSession.mockResolvedValue({ data: { session: null } })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    delete (window as { Capacitor?: unknown }).Capacitor
  })

  it('no longer renders the retired AppStoreNote footnote', () => {
    renderLanding()
    // #1333's note is gone — its info now lives in the primary CTA itself.
    expect(screen.queryByText('iPhone 版已在 App Store')).not.toBeInTheDocument()
  })

  it('swaps the primary CTA and its mobile hint to the App Store variant for an iPhone browser visitor', async () => {
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(IPHONE_UA)
    renderLanding()
    const links = await screen.findAllByText(zhTW.landing.appStoreCta)
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.closest('a')).toHaveAttribute('href', 'https://apps.apple.com/app/id6779264784?pt=128976951&ct=landing&mt=8')
    }
    expect(screen.getByText(zhTW.landing.appStoreCtaHint)).toBeInTheDocument()
  })

  it('never shows the App Store CTA inside the iOS native shell (Apple 3.1.1)', async () => {
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(IPHONE_UA)
    ;(window as unknown as { Capacitor: { getPlatform: () => string } }).Capacitor = {
      getPlatform: () => 'ios',
    }
    renderLanding()
    // The pending render already shows `cta` (#1521), so let the resolver
    // effect settle explicitly before asserting no App Store variant appears.
    await act(async () => {})
    expect(screen.queryByText(zhTW.landing.appStoreCta)).not.toBeInTheDocument()
  })

  it('keeps the header sign-in label when Android resolves to the Play Store CTA', async () => {
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(ANDROID_UA)
    const { container } = renderLanding()
    const hero = within(container.querySelector<HTMLElement>('#landing-hero')!)
    expect(await hero.findByRole('link', { name: zhTW.landing.playStoreCta })).toHaveClass('landing-a3-primary')
    const signIn = screen.getByRole('link', { name: zhTW.landing.heroA3.signInAria })
    expect(signIn).toHaveTextContent(zhTW.landing.heroA3.signIn)
    expect(signIn).toHaveAttribute('href', '/zh-TW/sign-in?from=landing')
  })
})

describe('Landing — SSR CTAs work without JS (#1521)', () => {
  it('server HTML has labelled, clickable sign-in links for the header and hero CTAs', async () => {
    const { renderToString } = await import('react-dom/server')
    const html = renderToString(
      <Landing
        t={zhTW.landing}
        signInHref="/zh-TW/sign-in"
        dashboardHref="/dashboard"
        locale="zh-TW"
        showLaunchBanner
        checkingLabel={zhTW.signIn.signingIn}
        useCaseHrefs={{ cohabitation: '/a', newlyweds: '/b', petOwners: '/c', hub: '/d' }}
        migrateHrefs={{ honeydue: '/e', spendee: '/f', cwmoney: '/g', hub: '/h' }}
        featureOutingHref="/i"
        legalLinks={{ termsHref: '/t', termsLabel: 't', privacyHref: '/p', privacyLabel: 'p' }}
      />,
    )
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const anchorsWith = (label: string) =>
      [...doc.querySelectorAll('a')].filter((a) => a.textContent?.trim() === label)

    const primary = anchorsWith(zhTW.landing.cta)
    const signIn = anchorsWith(zhTW.landing.heroA3.signIn)
    expect(primary).toHaveLength(1)
    expect(signIn).toHaveLength(1)
    expect(doc.querySelectorAll('a[href="/zh-TW/sign-in?from=landing"]')).toHaveLength(2)
    for (const a of [...signIn, ...primary]) {
      expect(a.getAttribute('href')).toBe('/zh-TW/sign-in?from=landing')
      expect(a.hasAttribute('aria-hidden')).toBe(false)
      expect(a.hasAttribute('tabindex')).toBe(false)
      expect(a.className).not.toMatch(/pointer-events-none|opacity-0|text-transparent/)
      expect(a.innerHTML).not.toMatch(/text-transparent/)
    }
    expect(html).not.toContain('groups.google.com')
    expect(html).not.toContain('android-beta')
    // #1901: the Play badge and launch banner are server-rendered (no layout
    // shift) but every Play anchor in the SSR HTML sits inside an element the
    // pre-paint shell flag hides, so no shell ever paints one.
    const playAnchors = [...doc.querySelectorAll('a[href*="play.google.com"]')]
    expect(playAnchors.length).toBe(2)
    const hiddenInShell = (el: Element | null): boolean =>
      !!el && (el.className.includes('[html[data-native-shell]_&]:hidden') || hiddenInShell(el.parentElement))
    for (const a of playAnchors) expect(hiddenInShell(a)).toBe(true)
    // #1930: same for the App Store badge. #1906 adds one more apps.apple.com
    // link, "iPhone App" in the compact trust row (ct=landing-desktop); the main
    // CTA is the sign-in link until the platform resolves, so these two are the
    // only ones, and both are swapped out inside the native shells.
    const appAnchors = [...doc.querySelectorAll('a[href*="apps.apple.com"]')]
    expect(appAnchors.length).toBe(2)
    expect(appAnchors.map((a) => /ct=([\w-]+)/.exec(a.getAttribute('href')!)![1]).sort()).toEqual([
      'landing-badge',
      'landing-desktop',
    ])
    for (const a of appAnchors) expect(hiddenInShell(a)).toBe(true)
    // Raw count over the whole server HTML (attributes, JSON-LD, meta, preload,
    // plain text), so a stray App Store mention outside those two turns red.
    expect(html.split('apps.apple.com').length - 1).toBe(2)
  })
})

describe('Landing — example card (#1852)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getSession.mockReturnValue(new Promise(() => {}))
  })

  it('is a figure whose caption is the one sentence screen readers get', () => {
    renderLanding()
    const fig = screen.getByRole('figure')
    // The caption is visually hidden, not aria-hidden: that is what VoiceOver reads.
    // (jsdom's accessible-name code does not derive a figure's name from its
    // figcaption, so assert on the figcaption itself rather than getByRole name.)
    const caption = fig.querySelector('figcaption')!
    expect(caption.textContent).toBe(zhTW.landing.exampleCardCaption)
    expect(caption.className).toContain('sr-only')
    expect(caption.closest('[aria-hidden="true"]')).toBeNull()
    // The visual copy sits in one aria-hidden subtree so the numbers are not read twice.
    const visual = fig.querySelector('[aria-hidden="true"]')!
    expect(visual.textContent).toContain(zhTW.landing.exampleCardTitle)
    expect(visual.textContent).toContain(zhTW.landing.exampleCardSub)
    expect(visual.textContent).toContain(zhTW.landing.exampleCardAmount)
    expect(visual.textContent).toContain(zhTW.landing.exampleCardResult)
  })

  // The card stands in for the real app screen, so its numbers have to add up
  // and its result line has to read exactly like the app's own split result.
  it.each([
    ['zh-TW', zhTW],
    ['zh-CN', zhCN],
    ['en', en],
    ['ja', ja],
  ] as const)('%s: the result is half the amount, in the app\'s wording', (_, t) => {
    const amountText = t.landing.exampleCardAmount.match(/[\d,]+/)![0]
    const resultText = t.landing.exampleCardResult.match(/[\d,]+/)![0]
    const toNumber = (s: string) => Number(s.replace(/,/g, ''))
    expect(toNumber(resultText) * 2).toBe(toNumber(amountText))
    const resultMoney = t.landing.exampleCardResult.match(/[^\s\d,]*[\d,]+/)![0]
    expect(t.landing.exampleCardResult).toBe(
      t.splitTypeSelector.partnerOwesYouAmount.replace('{amount}', resultMoney),
    )
    expect(t.landing.exampleCardCaption).toContain(amountText)
    expect(t.landing.exampleCardCaption).toContain(resultText)
  })

  it('hides from xl up and ships no image, script or interactive element', () => {
    renderLanding()
    const fig = screen.getByRole('figure')
    expect(fig.className).toContain('xl:hidden')
    expect(fig.querySelector('img, picture, svg, script, a, button')).toBeNull()
  })

  it('follows the store badges, the desktop QR card and the zh-TW launch film', () => {
    const { container } = renderLanding()
    const fig = screen.getByRole('figure')
    const badge = container.querySelector('.landing-a3-downloads')!.firstElementChild!
    expect(badge.querySelector(`img[alt="${zhTW.landing.playBadgeAlt}"]`)).not.toBeNull()
    const qrCard = badge.nextElementSibling!
    expect(qrCard).toBe(screen.getByTestId('desktop-download-block'))
    const film = qrCard.nextElementSibling!
    expect(film.getAttribute('data-testid')).toBe('launch-film')
    expect(film.nextElementSibling).toBe(fig)
  })
})
