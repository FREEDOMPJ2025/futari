'use client'

import { useSyncExternalStore } from 'react'
import { SegmentedToggle } from '@/components/ui/SegmentedToggle'
import { useTranslations } from '@/lib/i18n/client'
import { applyThemeToDocument, parseThemePreference, writeThemeCookie, type ThemePreference } from '@/lib/theme'

const preferences: ThemePreference[] = ['light', 'dark', 'system']

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function getDocumentPreference() {
  return parseThemePreference(document.documentElement.dataset.theme)
}

export function ThemeSelector({ initialPreference }: { initialPreference: ThemePreference }) {
  const { appearance } = useTranslations().settings
  // Next can reuse the settings payload on back/forward navigation.
  const preference = useSyncExternalStore(subscribe, getDocumentPreference, () => initialPreference)

  function select(next: ThemePreference) {
    writeThemeCookie(next)
    applyThemeToDocument(next)
  }

  return (
    <div className="rounded-card border border-hairline bg-surface px-5 py-4">
      <div className="mb-2 text-sm font-medium text-ink">{appearance.label}</div>
      <SegmentedToggle
        ariaLabel={appearance.label}
        className="max-w-full flex-wrap [&>button]:h-auto [&>button]:min-h-control-md [&>button]:min-w-[var(--control-md)]"
        options={preferences.map((value) => ({
          id: value,
          label: appearance[value],
          active: preference === value,
          onClick: () => select(value),
        }))}
      />
    </div>
  )
}
