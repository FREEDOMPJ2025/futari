import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AvatarVisibilityToggle } from '@/app/(dashboard)/settings/_components/AvatarVisibilityToggle'
import { DeleteAccountButton } from '@/app/(dashboard)/settings/_components/DeleteAccountButton'
import { LogoutButton } from '@/app/(dashboard)/settings/_components/LogoutButton'
import { TranslationsProvider } from '@/lib/i18n/client'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { isNavigatingAway } from '@/lib/observability/navigatingAway'

const { signOut, requestAccountDeletion, updateAvatarHidden, refresh } = vi.hoisted(() => ({
  signOut: vi.fn(),
  requestAccountDeletion: vi.fn(),
  updateAvatarHidden: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/actions/auth', () => ({ signOut }))
vi.mock('@/actions/account', () => ({ requestAccountDeletion }))
vi.mock('@/actions/profile', () => ({ updateAvatarHidden }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))
vi.mock('@/lib/offline/swControl', () => ({
  createSequence: () => 1,
  beginOfflineOff: async () => {},
  finishOfflineOff: async () => {},
}))

afterEach(() => {
  cleanup()
  Reflect.deleteProperty(globalThis, '__futariNavigatingAway')
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

function renderSettings(element: ReactElement) {
  render(<TranslationsProvider value={zhTW} locale="zh-TW">{element}</TranslationsProvider>)
}

describe('settings navigation (#1948)', () => {
  it.each([
    { label: zhTW.logoutButton.label, element: <LogoutButton />, action: signOut },
    { label: zhTW.deleteAccountButton.label, element: <DeleteAccountButton />, action: requestAccountDeletion },
  ])('marks navigating away before invoking $label', async ({ label, element, action }) => {
    const replace = vi.fn()
    vi.stubGlobal('location', { ...window.location, replace })
    const observedFlag = vi.fn()
    let resolveAction!: () => void
    const pendingAction = new Promise<void>((resolve) => { resolveAction = resolve })
    action.mockImplementation(() => {
      observedFlag(isNavigatingAway())
      return pendingAction
    })

    renderSettings(element)
    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(isNavigatingAway()).toBe(false)
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: label }))

    await waitFor(() => expect(observedFlag).toHaveBeenCalledExactlyOnceWith(true))
    expect(replace).not.toHaveBeenCalled()
    resolveAction()
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'))
  })

  it('leaves the flag unset when saving avatar visibility', async () => {
    updateAvatarHidden.mockResolvedValue({ ok: true })

    renderSettings(<AvatarVisibilityToggle avatarHidden={false} />)
    fireEvent.click(screen.getByRole('switch'))

    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1))
    expect(updateAvatarHidden).toHaveBeenCalledExactlyOnceWith(true)
    expect(isNavigatingAway()).toBe(false)
  })
})
