'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PageFutariLantern } from '@/components/FutariLantern'

export function WaitingCurtain({ label, trigger }: { label: string; trigger?: HTMLElement | null }) {
  const curtain = useRef<HTMLDivElement>(null)
  const [announcement, setAnnouncement] = useState('')

  // Give assistive technology a rendered frame to register the empty region.
  // The visible message is present throughout, including while the SVG loads.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setAnnouncement(label))
    })
    return () => cancelAnimationFrame(frame)
  }, [label])

  useLayoutEffect(() => {
    const overlay = curtain.current
    if (!overlay) return

    const previous = trigger ?? document.activeElement
    const covered = new Set<Element>()
    const observer = new MutationObserver(cover)
    const branches: { parent: HTMLElement; current: HTMLElement }[] = []

    // Cover siblings up to the body. This includes footer links and any
    // portal controls while leaving the curtain's own live region exposed.
    for (let current: HTMLElement = overlay; current.parentElement && current !== document.body; current = current.parentElement) {
      const parent = current.parentElement
      branches.push({ parent, current })
      observer.observe(parent, { childList: true })
    }

    function cover() {
      for (const { parent, current } of branches) {
        for (const sibling of parent.children) {
          if (sibling === current || sibling.hasAttribute('inert')) continue
          sibling.setAttribute('inert', '')
          covered.add(sibling)
        }
      }
    }

    cover()
    return () => {
      observer.disconnect()
      for (const sibling of covered) sibling.removeAttribute('inert')
      // React may still be re-enabling the OAuth buttons during this cleanup.
      queueMicrotask(() => {
        if (overlay.isConnected) return
        const resume = previous instanceof HTMLElement && previous !== document.body && previous.isConnected
          ? previous
          : document.querySelector<HTMLElement>('main [data-waiting-resume], main .landing-a3-sign-in')
        if (!resume?.closest('[inert]')) resume?.focus()
      })
    }
  }, [trigger])

  return (
    <div
      ref={curtain}
      tabIndex={-1}
      className="fixed inset-0 z-modal flex flex-col items-center overflow-y-auto bg-[var(--bg-committed)] px-[max(1.5rem,env(safe-area-inset-left),env(safe-area-inset-right))] py-[max(1.5rem,env(safe-area-inset-top),env(safe-area-inset-bottom))] text-center"
    >
      <div className="my-auto flex w-full max-w-md shrink-0 flex-col items-center gap-3">
        <div aria-hidden="true" className="flex flex-col items-center gap-4">
          <div className="relative grid size-24 place-items-center [@media(max-height:480px)]:size-18">
            <div className="waiting-lantern-glow absolute inset-0 rounded-full" />
            <div className="washi-grain absolute inset-0 rounded-full [mask-image:radial-gradient(circle,black,transparent_70%)]" />
            <PageFutariLantern size={96} className="relative size-24 [@media(max-height:480px)]:size-18" />
          </div>
          <div className="space-y-3">
            <p className="font-serif font-medium text-ink text-page leading-none tracking-[-1px]">Futari</p>
            <p lang="ja" className="text-sm text-ink-2 tracking-[3px]">ふたり</p>
          </div>
        </div>
        <p aria-hidden="true" className="w-full text-base text-ink-2 wrap-anywhere">{label}</p>
        <p role="status" className="sr-only">{announcement}</p>
      </div>
    </div>
  )
}
