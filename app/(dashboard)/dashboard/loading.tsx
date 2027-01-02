'use client'

import { PageFutariLantern } from '@/components/FutariLantern'
import { FeedLoadingMonth, FeedLoadingRows } from '../_components/FeedLoadingRows'
import { useMember, useViewedPartner } from '../_components/MemberContext'
import { RouteLoading } from '../_components/RouteLoading'

export default function Loading() {
  const { isPast, isSolo } = useMember()
  const { partner } = useViewedPartner()

  return (
    <RouteLoading>
      <div className="flex items-center justify-between gap-3 px-5 pt-[max(var(--safe-top),24px)] pb-2">
        <div className="flex min-w-0 flex-1 items-center gap-[10px]">
          {/* BrandHeader's 36px mark is 54px tall at its intrinsic aspect ratio. */}
          <div className="grid h-[54px] w-9 shrink-0 place-items-center">
            <PageFutariLantern size={24} className="size-6" />
          </div>
          <div data-loading-title className="grid h-lh items-center text-title">
            <span className="h-5 w-24 rounded bg-surface-alt" />
          </div>
        </div>
        <div className="size-8 rounded-full bg-surface-alt" />
      </div>

      <div className="px-5 pb-3">
        <div className="h-[38px] w-36 rounded-full border border-hairline bg-surface" />
      </div>

      {!isPast && (
        <>
          <div className="px-5 pt-6 pb-5">
            {isSolo ? (
              <div className="grid h-lh place-items-center text-xs"><div className="h-3 w-24 rounded bg-surface-alt" /></div>
            ) : (
              <div className="flex h-11 items-center justify-between gap-3">
                <div className="size-11 rounded-full bg-surface-alt" />
                <div className="mr-auto h-4 w-24 rounded bg-surface-alt" />
                <div className="size-8 rounded-full bg-surface-alt" />
              </div>
            )}
            <div className="mt-1.5 flex h-lh items-center justify-center text-amount-fluid leading-[1.05]">
              <div className="h-12 w-40 rounded-bubble bg-surface-alt" />
            </div>
            {isSolo && (
              <div className="mt-2 grid h-lh place-items-center text-xs"><div className="h-3 w-16 rounded bg-surface-alt" /></div>
            )}
          </div>

          <div className="flex h-9 items-center gap-5 px-5">
            <div className="h-3 w-20 rounded bg-surface-alt" />
            <div className="h-3 w-20 rounded bg-surface-alt" />
          </div>
        </>
      )}

      <div className="flex items-center justify-between px-6 pt-2 pb-1 text-xs">
        <div className="grid h-lh items-center"><div className="h-3 w-20 rounded bg-surface-alt" /></div>
        {partner && <div className="h-8 w-20 rounded-full border border-hairline bg-surface" />}
      </div>
      <FeedLoadingMonth dense />
      <FeedLoadingRows grain />
    </RouteLoading>
  )
}
