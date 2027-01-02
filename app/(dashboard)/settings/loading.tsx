import { BottomNavSkeleton } from '../_components/BottomNavSkeleton'
import { RouteLoading } from '../_components/RouteLoading'

export default function Loading() {
  return (
    <RouteLoading navigation={<BottomNavSkeleton />}>
      <div className="px-5 pt-[max(var(--safe-top),24px)] pb-4">
        <div className="grid h-lh items-center text-page"><div className="h-6 w-20 rounded bg-surface-alt" /></div>
        <div className="mt-0.5 grid h-lh items-center text-sm"><div className="h-3 w-44 rounded bg-surface-alt" /></div>
      </div>

      <div className="mx-4 mt-2 mb-5">
        <div className="relative flex items-center gap-3 overflow-hidden rounded-card border border-hairline bg-surface px-5 py-4">
          <div className="washi-grain pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative size-5.5 rounded-full bg-bg" />
          <div className="relative h-3 w-24 rounded bg-bg" />
        </div>
      </div>

      <div className="mx-4 mt-2 mb-5 flex flex-col gap-3">
        <SectionLabel />
        <CardPlaceholder />
        <CardPlaceholder secondary />
        <div className="rounded-card border border-hairline bg-surface px-5 py-4">
          <div className="mb-2 grid h-lh items-center text-sm"><div className="h-3 w-20 rounded bg-bg" /></div>
          <div className="h-12 w-48 max-w-full rounded-full bg-bg" />
        </div>
      </div>

      <div className="mx-4 mt-2 mb-5 flex flex-col gap-3">
        <SectionLabel />
        <CardPlaceholder />
        <CardPlaceholder />
        <CardPlaceholder secondary />
        <CardPlaceholder secondary />
        <CardPlaceholder />
      </div>

      <div className="mx-4 mt-4 mb-5">
        <div className="grid h-12 place-items-center"><div className="h-3 w-20 rounded bg-surface-alt" /></div>
        <div className="grid h-12 place-items-center"><div className="h-3 w-24 rounded bg-surface-alt" /></div>
      </div>
      <div className="mt-2 flex flex-col items-center pb-8 text-xs leading-relaxed">
        {[0, 1, 2].map((row) => (
          <div key={row} className="grid h-lh items-center"><div className="h-3 w-24 rounded bg-surface-alt" /></div>
        ))}
      </div>
    </RouteLoading>
  )
}

function SectionLabel() {
  return (
    <div className="-mb-1 grid h-lh items-center px-1 text-xs">
      <div className="h-3 w-10 rounded bg-surface-alt" />
    </div>
  )
}

function CardPlaceholder({ secondary = false }: { secondary?: boolean }) {
  return (
    <div className="rounded-card border border-hairline bg-surface px-5 py-4">
      <div className="grid h-lh items-center text-sm"><div className="h-3 w-24 rounded bg-bg" /></div>
      {secondary && (
        <div className="mt-0.5 grid h-lh items-center text-xs"><div className="h-3 w-44 max-w-full rounded bg-bg" /></div>
      )}
    </div>
  )
}
