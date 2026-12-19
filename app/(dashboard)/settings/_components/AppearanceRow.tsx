'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from '@/lib/i18n/client'
import {
  APPEARANCES,
  readAppearance,
  saveAppearance,
  type Appearance,
} from '@/lib/appearance'

/**
 * Follow system / light / dark, stored on this device (#1660).
 *
 * Lives in Settings for now; the left-top menu entry is #1665. The page is
 * server-rendered with the preference unknown, so the control starts on
 * "system" and reads localStorage after mount (never a hydration error), and the page colours themselves are already
 * right (the <head> script ran first).
 */
export function AppearanceRow() {
  const t = useTranslations()
  const [pref, setPref] = useState<Appearance>('system')
  useEffect(() => setPref(readAppearance()), [])

  const labels: Record<Appearance, string> = {
    system: t.settings.appearanceSystem,
    light: t.settings.appearanceLight,
    dark: t.settings.appearanceDark,
  }

  return (
    <div
      className="rounded-card px-5 py-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--hairline)' }}
    >
      <div className="text-sm font-medium" style={{ color: 'var(--ink)' }} id="appearance-label">
        {t.settings.appearance}
      </div>
      <div
        role="radiogroup"
        aria-labelledby="appearance-label"
        className="mt-3 flex gap-1 p-1 rounded-chip"
        style={{ background: 'var(--toggle-segment-track)' }}
      >
        {APPEARANCES.map((a) => {
          const selected = pref === a
          return (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setPref(a)
                saveAppearance(a)
              }}
              className="oik-segment flex-1 h-9 rounded-chip text-sm font-medium"
              style={{
                background: selected ? 'var(--toggle-segment-thumb)' : 'transparent',
                color: selected ? 'var(--ink)' : 'var(--ink-2)',
                boxShadow: selected ? 'var(--toggle-segment-thumb-shadow)' : 'none',
              }}
            >
              {labels[a]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
