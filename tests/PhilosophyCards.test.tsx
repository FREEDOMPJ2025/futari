import { describe, it, expect, vi, beforeEach } from 'vitest'
import { track } from '@/lib/analytics/track'
import { render, screen, fireEvent } from '@testing-library/react'
import PhilosophyCards from '@/app/onboarding/PhilosophyCards'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { zhCN } from '@/lib/i18n/locales/zh-CN'
import { en } from '@/lib/i18n/locales/en'
import { ja } from '@/lib/i18n/locales/ja'

// Stable across renders, like the real App Router instance — PhilosophyCards
// re-runs its localStorage check whenever `router` changes identity.
const { push, router } = vi.hoisted(() => {
  const push = vi.fn()
  return { push, router: { push, replace: vi.fn() } }
})
vi.mock('next/navigation', () => ({
  useRouter: () => router,
}))
vi.mock('@/lib/analytics/track', () => ({ track: vi.fn() }))

beforeEach(() => {
  localStorage.clear()
  push.mockClear()
  vi.mocked(track).mockClear()
})

describe('PhilosophyCards (#1163 / #1165)', () => {
  it('renders the locale it is given, with an h1 and a per-card h2', () => {
    render(<PhilosophyCards copy={en.onboarding} />)
    expect(screen.getByRole('heading', { level: 1, name: en.onboarding.heading })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Futari won’t ask')
    expect(screen.queryByText(/誰花得比較多/)).not.toBeInTheDocument()
  })

  it('has no top-right skip: the only skip is the secondary button, with the #1829 label', () => {
    render(<PhilosophyCards copy={en.onboarding} />)
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Skip to setup' })).toBeInTheDocument()
  })

  it('moves focus to the new heading and announces progress when a card changes', () => {
    render(<PhilosophyCards copy={en.onboarding} />)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    const heading = screen.getByRole('heading', { level: 2 })
    expect(heading).toHaveTextContent('What comes into Futari')
    expect(document.activeElement).toBe(heading)
    expect(screen.getByText('Card 2 of 5')).toHaveAttribute('aria-live', 'polite')
  })

  it('renders *emphasis* as <em> without the asterisks', () => {
    render(<PhilosophyCards copy={zhTW.onboarding} />)
    fireEvent.click(screen.getByRole('button', { name: '繼續' }))
    const em = screen.getByRole('heading', { level: 2 }).querySelector('em')
    expect(em).toHaveTextContent('共同的')
    expect(screen.getByRole('heading', { level: 2 }).textContent).not.toContain('*')
  })

  it('uses the start label on the last card and leaves for /setup', () => {
    render(<PhilosophyCards copy={ja.onboarding} />)
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: ja.onboarding.next }))
    fireEvent.click(screen.getByRole('button', { name: ja.onboarding.start }))
    expect(push).toHaveBeenCalledWith('/setup')
  })
})

describe('skip path (#1829)', () => {
  it.each([0, 1, 2, 3])('card %i: 直接開始使用 goes to /setup, marks seen, records the entry', (n) => {
    render(<PhilosophyCards copy={en.onboarding} />)
    for (let i = 0; i < n; i++) fireEvent.click(screen.getByRole('button', { name: en.onboarding.next }))
    fireEvent.click(screen.getByRole('button', { name: en.onboarding.skip }))
    expect(push).toHaveBeenCalledWith('/setup')
    expect(localStorage.getItem('oikos_philosophy_seen')).toBe('true')
    expect(track).toHaveBeenCalledWith('onboarding_cards_exited', { entry: 'skip', card: n + 1 })
  })

  it('the last card has the start button only, and it records entry=start', () => {
    render(<PhilosophyCards copy={en.onboarding} />)
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: en.onboarding.next }))
    expect(screen.queryByRole('button', { name: en.onboarding.skip })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: en.onboarding.start }))
    expect(push).toHaveBeenCalledWith('/setup')
    expect(localStorage.getItem('oikos_philosophy_seen')).toBe('true')
    expect(track).toHaveBeenCalledWith('onboarding_cards_exited', { entry: 'start', card: 5 })
  })

  it('stays pressable straight after 繼續 (controls are not part of the sliding card)', () => {
    render(<PhilosophyCards copy={zhTW.onboarding} />)
    const skip = screen.getByRole('button', { name: '直接開始使用' })
    fireEvent.click(screen.getByRole('button', { name: '繼續' }))
    expect(screen.getByRole('button', { name: '直接開始使用' })).toBe(skip)
    fireEvent.click(skip)
    expect(push).toHaveBeenCalledWith('/setup')
  })

  it('onboarding.skip is verbatim in all four locales', () => {
    expect(zhTW.onboarding.skip).toBe('直接開始使用')
    expect(zhCN.onboarding.skip).toBe('直接开始使用')
    expect(en.onboarding.skip).toBe('Skip to setup')
    expect(ja.onboarding.skip).toBe('すぐに使い始める')
  })
})

describe('onboarding copy discipline', () => {
  const locales = { 'zh-TW': zhTW, 'zh-CN': zhCN, en, ja }

  it.each(Object.entries(locales))('%s has no exclamation marks or banned words', (_, t) => {
    const all = JSON.stringify(t.onboarding)
    expect(all).not.toMatch(/[!！]/)
    expect(all).not.toMatch(/管理|追蹤|追踪|監控|监控/)
  })

  it.each(Object.entries(locales))('%s has balanced *emphasis* markers', (_, t) => {
    for (const card of t.onboarding.cards) {
      for (const line of card.quote) {
        expect((line.match(/\*/g) ?? []).length % 2).toBe(0)
      }
    }
  })
})
