'use client'

import { useTranslations } from '@/lib/i18n/client'

type HintType = 'child' | 'pet' | 'plant' | 'house' | 'car' | 'item'

type HintStyle = {
  accentColor: string
  borderColor: string
}

const STYLE: Record<HintType, HintStyle> = {
  pet:   { accentColor: 'color-mix(in srgb, #9A6B3F 84%, var(--ink))', borderColor: 'color-mix(in srgb, #9A6B3F 35%, transparent)' },
  child: { accentColor: 'color-mix(in srgb, #A85B6A 83%, var(--ink))', borderColor: 'color-mix(in srgb, #A85B6A 35%, transparent)' },
  plant: { accentColor: 'color-mix(in srgb, #5A7A4A 83%, var(--ink))', borderColor: 'color-mix(in srgb, #5A7A4A 35%, transparent)' },
  house: { accentColor: 'color-mix(in srgb, #7A5A38 73%, var(--ink))', borderColor: 'color-mix(in srgb, #7A5A38 35%, transparent)' },
  car:   { accentColor: 'color-mix(in srgb, var(--asset-color-car) 47%, var(--ink))', borderColor: 'color-mix(in srgb, var(--asset-color-car) 35%, transparent)' },
  item:  { accentColor: 'color-mix(in srgb, var(--asset-color-item) 50%, var(--ink))', borderColor: 'color-mix(in srgb, var(--asset-color-item) 35%, transparent)' },
}

interface AibutsuHintCardProps {
  type: HintType
  /** Omit to render the hint without a CTA button — used for past (read-only)
   *  chapters, where there is no entry point that can open AddSheet (#1326). */
  onCtaPress?: () => void
}

export function AibutsuHintCard({ type, onCtaPress }: AibutsuHintCardProps) {
  const t = useTranslations()
  const style = STYLE[type]
  const items =
    type === 'pet'   ? t.assetDetail.hint.itemsPet
    : type === 'child' ? t.assetDetail.hint.itemsChild
    : type === 'plant' ? t.assetDetail.hint.itemsPlant
    : type === 'car'   ? t.assetDetail.hint.itemsCar
    : type === 'item'  ? t.assetDetail.hint.itemsItem
    : t.assetDetail.hint.itemsHouse
  return (
    <div
      className="mx-4 rounded-bubble p-3.5 bg-surface"
      style={{
        border: `1.5px dashed ${style.borderColor}`,
      }}
    >
      <p
        className="text-xs font-medium mb-1.5"
        style={{ color: style.accentColor, letterSpacing: '0.3px' }}
      >
        {t.assetDetail.hint.title}
      </p>
      <p
        className="text-xs mb-2.5 text-ink-2"
        style={{ lineHeight: 1.9 }}
      >
        {items}
      </p>
      {onCtaPress && (
        <button
          type="button"
          onClick={onCtaPress}
          className="relative w-full h-9 rounded-chip border text-sm font-medium cursor-pointer before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] bg-[var(--btn-secondary-bg)] border-[color:var(--btn-secondary-border)] text-[var(--btn-secondary-text)]"
          style={{
            letterSpacing: '0.2px',
          }}
        >
          {t.assetDetail.hint.cta}
        </button>
      )}
    </div>
  )
}
