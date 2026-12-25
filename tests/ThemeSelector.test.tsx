import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeSelector } from '@/app/(dashboard)/settings/_components/ThemeSelector'
import { applyThemeToDocument, writeThemeCookie } from '@/lib/theme'
import { I18nWrapper } from './_mocks/i18n'

afterEach(() => {
  writeThemeCookie('system')
  applyThemeToDocument('system')
})

describe('ThemeSelector', () => {
  it('uses the server preference for the initial HTML', () => {
    applyThemeToDocument('light')
    const container = document.createElement('div')
    container.innerHTML = renderToStaticMarkup(<I18nWrapper><ThemeSelector initialPreference="dark" /></I18nWrapper>)
    expect(within(container).getByRole('button', { name: '深色' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('renders three named options and selects the server preference on first render', () => {
    applyThemeToDocument('light')
    render(<I18nWrapper><ThemeSelector initialPreference="light" /></I18nWrapper>)
    const group = screen.getByRole('group', { name: '外觀' })
    const buttons = within(group).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['淺色', '深色', '跟隨系統'])
    expect(within(group).getByRole('button', { name: '淺色' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('reflects live appearance when a cached settings payload is revisited', () => {
    applyThemeToDocument('dark')
    render(<I18nWrapper><ThemeSelector initialPreference="light" /></I18nWrapper>)
    expect(screen.getByRole('button', { name: '深色' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('persists an explicit choice immediately and clears it for system', async () => {
    render(<I18nWrapper><ThemeSelector initialPreference="system" /></I18nWrapper>)
    const root = document.documentElement
    const dark = screen.getByRole('button', { name: '深色' })
    const light = screen.getByRole('button', { name: '淺色' })
    const system = screen.getByRole('button', { name: '跟隨系統' })

    expect(system).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(dark)
    await waitFor(() => expect(dark).toHaveAttribute('aria-pressed', 'true'))
    expect(document.cookie).toContain('futari_theme=dark')
    expect(root).toHaveAttribute('data-theme', 'dark')
    fireEvent.click(light)
    await waitFor(() => expect(light).toHaveAttribute('aria-pressed', 'true'))
    expect(document.cookie).toContain('futari_theme=light')
    expect(root).toHaveAttribute('data-theme', 'light')
    fireEvent.click(system)
    await waitFor(() => expect(light).toHaveAttribute('aria-pressed', 'false'))
    expect(system).toHaveAttribute('aria-pressed', 'true')
    expect(document.cookie).not.toContain('futari_theme=')
    expect(root).not.toHaveAttribute('data-theme')
  })
})
