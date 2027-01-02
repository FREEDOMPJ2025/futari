export function FeedLoadingMonth({ dense = false }: { dense?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-6 ${dense ? 'pt-2 pb-1 text-sm' : 'pt-4 pb-2 text-base'}`}>
      <div className="grid h-lh items-center"><span className="h-3 w-16 rounded bg-surface-alt" /></div>
      <div className="h-3 w-20 rounded bg-surface-alt" />
    </div>
  )
}

export function FeedLoadingRows({ rows = 5, grain = false }: { rows?: number; grain?: boolean }) {
  return (
    <div className="relative mx-4 divide-y divide-hairline overflow-hidden rounded-tile border border-hairline bg-surface">
      {grain && <div className="washi-grain pointer-events-none absolute inset-0 opacity-50" />}
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="relative flex h-17 items-center gap-3 px-3.5">
          <div className="size-8 shrink-0 rounded-full bg-bg" />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-3 w-3/5 rounded bg-bg" />
            <div className="h-2.5 w-16 max-w-full rounded bg-bg" />
          </div>
          <div className="h-4 w-14 rounded bg-bg" />
        </div>
      ))}
    </div>
  )
}
