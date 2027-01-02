import { FeedLoadingMonth, FeedLoadingRows } from '../_components/FeedLoadingRows'
import { RouteLoading } from '../_components/RouteLoading'

export default function Loading() {
  return (
    <RouteLoading>
      <div className="sticky top-[var(--top-stack-h)] z-20 bg-bg pt-[max(var(--safe-top),24px)]">
        <div className="flex items-center justify-between px-5 pb-3 text-page">
          <div data-loading-title className="grid h-lh items-center"><span className="h-6 w-20 rounded bg-surface-alt" /></div>
          <div className="h-4 w-12 rounded bg-surface-alt" />
        </div>
        <div className="px-5 pb-3">
          <div className="h-10 w-40 rounded-full border border-hairline bg-surface" />
        </div>
        <div className="flex items-center gap-2 px-5 pb-3">
          <div className="h-8 w-28 rounded-full border border-hairline bg-surface" />
          <div className="h-8 w-20 rounded-full border border-hairline bg-surface" />
        </div>
      </div>

      <div className="relative overflow-hidden border-b border-hairline bg-surface px-5 py-4">
        <div className="washi-grain pointer-events-none absolute inset-x-0 bottom-0 h-1/3 opacity-50" />
        <div className="relative mb-3 flex h-7 items-center justify-between">
          <div className="h-4 w-24 rounded bg-bg" />
          <div className="size-7 rounded-full bg-bg" />
        </div>
        <div className="relative grid h-lh items-center text-xs">
          <div className="h-3 w-44 rounded bg-bg" />
        </div>
        {/* The default all-records tab shows the daily trend plot. */}
        <div className="relative mt-3 mb-3">
          <div className="grid aspect-[320/152] place-items-center rounded-washi bg-bg">
            <div className="w-full border-t border-hairline" />
          </div>
          <div className="mt-1 flex h-lh items-center justify-between text-xs">
            <div className="h-2 w-4 rounded bg-bg" />
            <div className="h-2 w-4 rounded bg-bg" />
            <div className="h-2 w-4 rounded bg-bg" />
          </div>
          <div className="mt-1 flex h-lh items-center justify-center text-xs">
            <div className="h-3 w-32 rounded bg-bg" />
          </div>
        </div>
      </div>

      <FeedLoadingMonth />
      <FeedLoadingRows rows={7} />
    </RouteLoading>
  )
}
