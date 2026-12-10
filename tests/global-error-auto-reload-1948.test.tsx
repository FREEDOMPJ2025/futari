/**
 * #1948 — Sentry PRJ-FUTARI-9 on /dashboard and /settings in the iOS shell: an
 * RSC stream (router.refresh() after the app returns to the foreground) dies
 * while the (dashboard) layout chunk is still pending, the router throws
 * `TypeError: Load failed` for a segment only the root boundary sits above, and
 * app/global-error.tsx paints "出了點問題". Its reset() re-renders the same
 * rejected payload, so only a full reload recovers.
 *
 * Failure looks like: the user returns to the app, sees the error page, and the
 * network works again a second later; or a reload loop / a reload into a dead
 * network (WebView's own failure page) if the guards are dropped.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'

const capture = vi.hoisted(() => vi.fn())
vi.mock('@/lib/observability/sentryClient', () => ({ captureException: capture }))

import GlobalError from '@/app/global-error'
import AssetsError from '@/app/(dashboard)/assets/error'
import DashboardError from '@/app/(dashboard)/dashboard/error'
import RecordsError from '@/app/(dashboard)/records/error'
import ReviewError from '@/app/(dashboard)/review/[month]/error'
import SettingsError from '@/app/(dashboard)/settings/error'
import TripsError from '@/app/(dashboard)/trips/error'
import { TranslationsProvider } from '@/lib/i18n/client'
import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { markNavigatingAway } from '@/lib/observability/navigatingAway'
import {
  RELOAD_GUARD_MS,
  canAutoReload,
  markAutoReload,
  networkReachable,
} from '@/lib/observability/autoReload'

const originalLocation = window.location
const reload = vi.fn()
const reset = vi.fn()
const fetchMock = vi.fn()

function probeOk() {
  fetchMock.mockResolvedValue({ ok: true })
}
function probeDown() {
  fetchMock.mockRejectedValue(new TypeError('Load failed'))
}
async function settle(ms: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms) })
}
async function flushReport() {
  vi.useRealTimers()
  await vi.dynamicImportSettled()
  expect(capture).toHaveBeenCalledTimes(1)
}

beforeEach(() => {
  capture.mockReset()
  reload.mockReset()
  reset.mockReset()
  fetchMock.mockReset()
  window.sessionStorage.clear()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { ...originalLocation, pathname: '/dashboard', reload },
  })
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  cleanup()
  Reflect.deleteProperty(globalThis, '__futariNavigatingAway')
  Object.defineProperty(window, 'location', { configurable: true, value: originalLocation })
})

describe('dashboard route error auto-reload (#1948)', () => {
  function renderDashboard(error: Error) {
    return render(
      <TranslationsProvider value={zhTW} locale="zh-TW">
        <DashboardError error={error} reset={reset} />
      </TranslationsProvider>,
    )
  }

  it('waits blank, reports one reload, and shows the fallback on the next attempt within 60 seconds', async () => {
    probeOk()
    const first = renderDashboard(new TypeError('Load failed'))
    expect(first.container).toBeEmptyDOMElement()
    await settle(999)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
    await settle(1)
    expect(reload).toHaveBeenCalledTimes(1)
    first.unmount()

    const second = renderDashboard(new TypeError('Load failed'))
    expect(second.getByRole('button')).toBeVisible()
    await settle(1100)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(reload).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
    await vi.waitFor(() => expect(capture).toHaveBeenCalledTimes(2))
    expect(capture).toHaveBeenCalledWith(expect.any(TypeError), {
      tags: { area: 'route-error', route: 'dashboard', op: 'auto-reload' },
    })
  })

  it.each([new TypeError('boom'), new Error('Load failed')])('shows the fallback immediately for %s', async (error) => {
    probeOk()
    expect(renderDashboard(error).getByRole('button')).toBeVisible()
    await settle(1100)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
  })

  it('does not probe or reload while navigating away', async () => {
    probeOk()
    markNavigatingAway()
    renderDashboard(new TypeError('Load failed'))
    await settle(1100)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
  })

  it('shows the fallback after a failed probe', async () => {
    probeDown()
    const view = renderDashboard(new TypeError('Load failed'))
    expect(view.container).toBeEmptyDOMElement()
    await settle(1000)
    expect(view.getByRole('button')).toBeVisible()
    expect(reload).not.toHaveBeenCalled()
  })

  it.each([
    ['dashboard', DashboardError],
    ['assets', AssetsError],
    ['records', RecordsError],
    ['review', ReviewError],
    ['settings', SettingsError],
    ['trips', TripsError],
  ] as const)('%s stays blank and reports once through a rerender after reload', async (route, Boundary) => {
    probeOk()
    const error = new TypeError('Load failed')
    const boundary = () => (
      <StrictMode>
        <TranslationsProvider value={zhTW} locale="zh-TW">
          <Boundary error={error} reset={reset} />
        </TranslationsProvider>
      </StrictMode>
    )
    const view = render(boundary())
    expect(view.queryByRole('button')).toBeNull()
    await settle(1100)
    expect(view.queryByRole('button')).toBeNull()
    expect(reload).toHaveBeenCalledTimes(1)

    view.rerender(boundary())
    expect(view.queryByRole('button')).toBeNull()
    await settle(1100)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(reload).toHaveBeenCalledTimes(1)
    await flushReport()
    expect(capture).toHaveBeenCalledWith(error, {
      tags: { area: 'route-error', route, op: 'auto-reload' },
    })
  })

  it.each(['getItem', 'setItem', 'getter'] as const)('shows the fallback when sessionStorage %s throws', async (operation) => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'sessionStorage')
    const storageError = operation === 'setItem'
      ? new DOMException('Storage quota exceeded', 'QuotaExceededError')
      : new DOMException('Storage access denied', 'SecurityError')
    const spy = operation === 'getter' ? undefined : vi.spyOn(Storage.prototype, operation).mockImplementation(() => {
      throw storageError
    })
    try {
      if (operation === 'getter') {
        Object.defineProperty(window, 'sessionStorage', {
          configurable: true,
          get() { throw storageError },
        })
      }
      probeOk()
      const error = new TypeError('Load failed')
      const view = renderDashboard(error)
      await settle(1100)
      expect(reload).not.toHaveBeenCalled()
      expect(view.getByRole('button')).toBeVisible()
      if (operation === 'setItem') {
        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect(spy).toHaveBeenCalledTimes(1)
      }
      await flushReport()
      expect(capture).toHaveBeenCalledWith(error, {
        tags: { area: 'route-error', route: 'dashboard' },
      })
    } finally {
      spy?.mockRestore()
      if (descriptor) Object.defineProperty(window, 'sessionStorage', descriptor)
      else Reflect.deleteProperty(window, 'sessionStorage')
    }
  })
})

describe('global-error auto-reload for a cancelled fetch (#1948)', () => {
  it('renders an empty body on the server without window', () => {
    vi.stubGlobal('window', undefined)
    const html = renderToString(<GlobalError error={new TypeError('Load failed')} reset={reset} />)
    expect(html).toMatch(/<body[^>]*><\/body>/)
  })

  it('stays blank, probes a static asset, then reloads once and reports with op=auto-reload', async () => {
    probeOk()
    const { container } = render(<GlobalError error={new TypeError('Load failed')} reset={reset} />)
    await settle(900)
    expect(reload).not.toHaveBeenCalled()
    expect(container.querySelector('h1')).toBeNull()
    expect(capture).not.toHaveBeenCalled()

    await settle(200)
    expect(fetchMock).toHaveBeenCalledWith('/favicon.ico', expect.objectContaining({ method: 'HEAD', cache: 'no-store' }))
    expect(reload).toHaveBeenCalledTimes(1)
    expect(reset).not.toHaveBeenCalled()
    expect(canAutoReload()).toBe(false)
    await flushReport()
    expect(capture.mock.calls[0][1]).toEqual({
      tags: { area: 'global-error', route: '/dashboard', op: 'auto-reload' },
    })
  })

  it('stays blank and reports once through a rerender after reload', async () => {
    probeOk()
    const error = new TypeError('Load failed')
    const view = render(<GlobalError error={error} reset={reset} />)
    await settle(1100)
    expect(reload).toHaveBeenCalledTimes(1)

    view.rerender(<GlobalError error={error} reset={reset} />)
    expect(view.container.querySelector('h1')).toBeNull()
    await settle(1100)
    expect(reload).toHaveBeenCalledTimes(1)
    await flushReport()
    expect(capture).toHaveBeenCalledWith(error, {
      tags: { area: 'global-error', route: '/dashboard', op: 'auto-reload' },
    })
  })

  it('shows the normal page and reports plainly when the network is still down', async () => {
    probeDown()
    const { container } = render(<GlobalError error={new TypeError('Load failed')} reset={reset} />)
    await settle(1100)
    expect(reload).not.toHaveBeenCalled()
    expect(canAutoReload()).toBe(true)
    expect(container.querySelector('h1')).not.toBeNull()
    await flushReport()
    expect(capture.mock.calls[0][1]).toEqual({ tags: { area: 'global-error', route: '/dashboard' } })
  })

  it('shows the normal page when the probe answers with an error status', async () => {
    fetchMock.mockResolvedValue({ ok: false })
    const { container } = render(<GlobalError error={new TypeError('Load failed')} reset={reset} />)
    await settle(1100)
    expect(reload).not.toHaveBeenCalled()
    expect(container.querySelector('h1')).not.toBeNull()
  })

  it('never reloads twice within the guard window (a page that fails again after the reload is shown)', async () => {
    probeOk()
    markAutoReload()
    const { container } = render(<GlobalError error={new TypeError('Load failed')} reset={reset} />)
    expect(container.querySelector('h1')).not.toBeNull()
    await settle(2000)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
    await flushReport()
  })

  it('does not reload for any other error', async () => {
    probeOk()
    const { container } = render(<GlobalError error={new Error('boom')} reset={reset} />)
    await settle(2000)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
    expect(container.querySelector('h1')).not.toBeNull()
    await flushReport()
  })
})

describe('autoReload guard', () => {
  it('opens again after RELOAD_GUARD_MS', () => {
    markAutoReload(1_000)
    expect(canAutoReload(1_000 + RELOAD_GUARD_MS - 1)).toBe(false)
    expect(canAutoReload(1_000 + RELOAD_GUARD_MS)).toBe(true)
  })

  it('treats an offline device as unreachable without probing', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    expect(await networkReachable()).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
