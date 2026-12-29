import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { I18nWrapper } from './_mocks/i18n'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { zhCN } from '@/lib/i18n/locales/zh-CN'
import { en } from '@/lib/i18n/locales/en'
import { ja } from '@/lib/i18n/locales/ja'

// #1900 — /settings footer credits the studio and links to its site, with the
// approved wording in all four locales.

const translations = vi.hoisted(() => ({ current: null as unknown }))

vi.mock('@/lib/i18n/t', () => ({ getTranslations: async () => translations.current }))
vi.mock('next/headers', () => ({ cookies: async () => new Map() }))
vi.mock('@/app/(dashboard)/settings/_components/QuickAccessRow', () => ({ QuickAccessRow: () => null }))
vi.mock('@/app/(dashboard)/settings/_components/InstallGuideRow', () => ({ InstallGuideRow: () => null }))
vi.mock('@/app/(dashboard)/settings/_components/AppFeedbackRows', () => ({ AppFeedbackRows: () => null }))
vi.mock('@/app/(dashboard)/settings/_components/OfflineBrowsingToggle', () => ({ OfflineBrowsingToggle: () => null }))
vi.mock('@/app/(dashboard)/settings/_components/LogoutButton', () => ({ LogoutButton: () => null }))
vi.mock('@/app/(dashboard)/settings/_components/DeleteAccountButton', () => ({ DeleteAccountButton: () => null }))
vi.mock('@/app/(dashboard)/settings/_components/DangerZone', () => ({ DangerZone: () => null }))

import { SettingsContent } from '@/app/(dashboard)/settings/_components/SettingsContent'

describe('SettingsContent studio credit', () => {
  it.each([
    ['zh-TW', zhTW, '有種實驗室 出品'],
    ['en', en, 'Made by Kind of Lab'],
    ['zh-CN', zhCN, '有种实验室 出品'],
    ['ja', ja, '開発・提供：Kind of Lab'],
  ])('%s links the approved credit to kindoflab.com', async (locale, dictionary, credit) => {
    translations.current = dictionary
    const el = await SettingsContent({
      viewer: { id: 'v', displayName: '小明', email: 'a@b.c', avatarUrl: null },
      partner: null,
      appVersion: '0.0.0',
      currentLocale: locale,
      viewerIsMemberA: true,
      groupBalance: 0,
      pendingSwap: null,
      tripSummary: { active: 0, past: 0 },
    })
    render(<I18nWrapper>{el}</I18nWrapper>)

    const link = screen.getByRole('link', { name: credit })
    expect(link.textContent).toBe(credit)
    expect(link).toHaveAttribute('href', 'https://www.kindoflab.com/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
