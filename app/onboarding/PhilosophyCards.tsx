'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageFutariLantern } from '@/components/FutariLantern'
import { track } from '@/lib/analytics/track'
import type { Translations } from '@/lib/i18n/locales/zh-TW'

const PHILOSOPHY_SEEN_KEY = 'oikos_philosophy_seen'
const TOTAL = 5

type Tone = 'ink' | 'accent' | 'credit'
const TEXT: Record<Tone, string> = { ink: 'text-ink', accent: 'text-accent-text', credit: 'text-credit-text' }
const TONES: Tone[] = ['ink', 'accent', 'accent', 'credit', 'ink']

type OnboardingCopy = Translations['onboarding']

/** `*phrase*` → italic accent, everything else plain. One line per string. */
function renderQuote(lines: readonly string[]) {
  return lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split(/(\*[^*]+\*)/).map((part, j) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2
          ? <em key={j} className="italic text-accent-text">{part.slice(1, -1)}</em>
          : <Fragment key={j}>{part}</Fragment>,
      )}
    </Fragment>
  ))
}

const PAPER = 'absolute overflow-hidden rounded-washi border border-hairline'
const GRAIN = 'washi-grain pointer-events-none absolute inset-0'
const RULE = 'border-t border-hairline'
const SEAL = 'size-1.5 shrink-0 rounded-full bg-[var(--washi-seal)]'

function LedgerIllustration({ index, copy }: { index: number; copy: OnboardingCopy }) {
  switch (index) {
    case 0:
      return (
        <>
          <div className={`${PAPER} inset-x-8 bottom-0 top-[62%] bg-surface`}>
            <div className={GRAIN} />
          </div>
          <PageFutariLantern size={112} className="absolute inset-x-0 bottom-[36%] mx-auto size-28 [@media(max-height:640px)]:size-20" />
        </>
      )
    case 1:
      return (
        <>
          <div className={`${PAPER} top-1/4 left-4 h-1/2 w-3/5 bg-surface-alt`}>
            <div className={GRAIN} />
          </div>
          <div className={`${PAPER} top-[30%] right-4 h-1/2 w-3/5 bg-surface`}>
            <div className={GRAIN} />
          </div>
          <div className={`${RULE} absolute inset-x-8 top-1/2`} />
          <PageFutariLantern size={48} className="absolute inset-0 m-auto size-12" />
        </>
      )
    case 2:
      return (
        <div className={`${PAPER} inset-x-5 inset-y-4 flex flex-col bg-surface p-4`}>
          <div className={GRAIN} />
          <div className="relative flex items-start justify-between gap-2">
            <div className="min-w-0 bg-surface font-mono text-xs text-ink-2 wrap-anywhere">{copy.paydayMark}</div>
            <PageFutariLantern size={48} className="size-12 shrink-0" />
          </div>
          <div className="relative mr-6 w-px flex-1 self-end bg-[var(--washi-seal)]" />
          <div className={`${RULE} relative flex items-center gap-2 pb-2 pt-3`}>
            <span className={SEAL} />
            <span className={`${RULE} w-1/2`} />
            <span className={`${RULE} ml-auto w-1/5`} />
          </div>
        </div>
      )
    case 3:
      return (
        <>
          <div className={`${PAPER} inset-x-5 inset-y-4 bg-surface-alt`}>
            <div className={GRAIN} />
            <div className={`${PAPER} inset-x-4 top-3 bottom-3 bg-surface`} />
            <div className="absolute inset-x-0 bottom-0 h-1/2 border-t border-hairline bg-surface-alt" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-hairline [clip-path:polygon(0_0,50%_65%,100%_0,50%_67%)]" />
          </div>
          <PageFutariLantern size={40} className="absolute inset-0 m-auto size-10" />
        </>
      )
    default:
      return (
        <>
          <div className={`${PAPER} inset-x-0 top-1/2 bottom-0 grid grid-cols-2 bg-surface`}>
            <div className={GRAIN} />
            <div className="border-r border-hairline bg-surface-alt/50" />
            <div className="relative mt-10 flex items-center gap-2 self-center px-3">
              <span className={SEAL} />
              <span className={`${RULE} flex-1`} />
            </div>
          </div>
          <div className="absolute inset-x-0 top-0 mx-auto grid size-28 place-items-center rounded-full bg-[radial-gradient(circle,var(--washi-glow),transparent_70%)] opacity-20" />
          <PageFutariLantern size={112} className="absolute inset-x-0 top-0 mx-auto size-28 [@media(max-height:640px)]:size-20" />
        </>
      )
  }
}

function CardBody({ index, copy }: { index: number; copy: OnboardingCopy }) {
  const card = copy.cards[index]
  const tone = TONES[index]
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="flex flex-col font-sans">
      <div aria-hidden="true" className="relative mx-auto mb-4 h-60 w-[calc(100%-2rem)] max-w-70 shrink-0 [@media(max-height:640px)]:h-40">
        <LedgerIllustration index={index} copy={copy} />
      </div>
      <div className="flex min-w-0 flex-col px-6 pb-4 wrap-anywhere">
        <p className={`mb-3.5 font-mono text-xs uppercase tracking-[2px] ${TEXT[tone]}`}>
          {pad(index + 1)} / {pad(TOTAL)} · {card.eyebrow}
        </p>
        <h2 tabIndex={-1} className="font-serif text-page font-medium leading-[1.45] tracking-[-0.3px] text-ink outline-none">
          {renderQuote(card.quote)}
        </h2>
        <p className="mt-4 max-w-[300px] text-sm leading-[1.7] text-ink-2">
          {card.subtitle}
        </p>
      </div>
    </div>
  )
}

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring-color)]'

interface ControlsProps {
  index: number
  copy: OnboardingCopy
  onSkip: () => void
  onNext: () => void
}

/**
 * Progress dots, the primary button and (cards 1–4) the way out to /setup.
 * Rendered once, outside the keyed card, so the 0.28s slide never moves it and
 * a press right after 繼續 still lands on 直接開始使用 (#1829).
 */
function Controls({ index, copy, onSkip, onNext }: ControlsProps) {
  const isLast = index === TOTAL - 1

  return (
    <div className="relative shrink-0 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)]">
      {/* Progress is announced through the live region instead. */}
      <div aria-hidden="true" className="mb-3 flex items-center justify-center gap-1.5">
        {Array.from({ length: TOTAL }).map((_, i) => (
          <span
            key={i}
            className={`block h-1.5 rounded-full motion-safe:transition-[width] motion-safe:duration-300 ${
              i === index ? 'w-5.5 bg-[var(--washi-seal)]' : 'w-1.5 bg-[var(--grabber)]'
            }`}
          />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onNext}
          className={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 wrap-anywhere rounded-full border-0 bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-medium tracking-label text-[var(--btn-primary-text)] ${FOCUS_RING}`}
        >
          {isLast ? copy.start : copy.next}
          <svg className="shrink-0" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M3 7h8m0 0L7.5 3.5M11 7l-3.5 3.5"
              stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {!isLast && (
          <button
            type="button"
            onClick={onSkip}
            className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center wrap-anywhere rounded-full border border-[var(--btn-secondary-border)] bg-transparent px-6 py-3 text-sm font-medium tracking-label text-[var(--btn-secondary-text)] ${FOCUS_RING}`}
          >
            {copy.skip}
          </button>
        )}
      </div>
    </div>
  )
}

export default function PhilosophyCards({ copy }: { copy: OnboardingCopy }) {
  const router = useRouter()
  const [index, setIndex] = useState(-1) // -1 = checking localStorage
  const stageRef = useRef<HTMLDivElement>(null)
  // Only move focus after the user advanced a card — never on first paint.
  const advancedRef = useRef(false)

  useEffect(() => {
    if (localStorage.getItem(PHILOSOPHY_SEEN_KEY) === 'true') {
      router.replace('/setup')
    } else {
      setIndex(0)
    }
  }, [router])

  // Each card mounts under `key={index}` so the slide-in animation replays.
  // Move focus from the persistent controls to the new card's heading so
  // a screen reader reads the new quote, and the next Tab reaches 繼續.
  useEffect(() => {
    if (!advancedRef.current) return
    stageRef.current?.querySelector<HTMLElement>('h2')?.focus()
  }, [index])

  // `entry` says which button got the user to /setup: 直接開始使用 on cards
  // 1–4 ('skip') or the last card's 開始 ('start'). `card` is 1–5. (#1829)
  const proceed = (entry: 'skip' | 'start') => {
    track('onboarding_cards_exited', { entry, card: index + 1 })
    localStorage.setItem(PHILOSOPHY_SEEN_KEY, 'true')
    router.push('/setup')
  }

  const onNext = () => {
    if (index >= TOTAL - 1) {
      proceed('start')
    } else {
      advancedRef.current = true
      setIndex(i => i + 1)
    }
  }

  if (index < 0) return null

  const progress = copy.progress
    .replace('{current}', String(index + 1))
    .replace('{total}', String(TOTAL))

  return (
    <div className="fixed inset-0 overflow-x-hidden overflow-y-auto bg-bg">
      <h1 className="sr-only">{copy.heading}</h1>
      {/* Lives outside the keyed subtree so it survives the card swap. */}
      <p className="sr-only" aria-live="polite">{progress}</p>
      <div ref={stageRef} className="mx-auto flex min-h-full max-w-md flex-col px-[max(env(safe-area-inset-left),env(safe-area-inset-right))] pt-[env(safe-area-inset-top)]">
        <div className="flex-1">
          <div key={index} className={index > 0 ? 'philosophy-card-in' : undefined}>
            <CardBody index={index} copy={copy} />
          </div>
        </div>
        <Controls
          index={index}
          copy={copy}
          onSkip={() => proceed('skip')}
          onNext={onNext}
        />
      </div>
    </div>
  )
}
