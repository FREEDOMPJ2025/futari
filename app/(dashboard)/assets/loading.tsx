'use client'

import { useSearchParams } from 'next/navigation'
import { useMember } from '../_components/MemberContext'
import { RouteLoading } from '../_components/RouteLoading'

export default function Loading() {
  const { canAccessGuardian, isFormerMember } = useMember()
  const searchParams = useSearchParams()
  const hasTabs = canAccessGuardian && !isFormerMember
  const showTypeFilters = !isFormerMember && (!hasTabs || searchParams.get('tab') !== 'guardian')

  return (
    <RouteLoading>
      <div className="flex items-center px-5 pt-[max(var(--safe-top),24px)] pb-3 text-page">
        <div className="grid h-lh items-center"><span className="h-6 w-16 rounded bg-surface-alt" /></div>
      </div>

      {hasTabs && (
        <div className="px-5 pb-2">
          <div className="h-10 w-36 rounded-full border border-hairline bg-surface" />
        </div>
      )}
      {showTypeFilters && (
        <div className="flex gap-2 px-4 pb-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="size-10 rounded-chip border border-hairline bg-surface" />
          ))}
        </div>
      )}

      <div className="mx-4 flex flex-col gap-3">
        {showTypeFilters && (
          <div className="px-1 pb-1 text-base">
            <div className="grid h-lh items-center"><div className="h-3 w-16 rounded bg-surface-alt" /></div>
          </div>
        )}
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="relative flex h-22 items-center gap-4 overflow-hidden rounded-tile border border-hairline bg-surface px-5"
          >
            {index === 0 && <div className="washi-grain pointer-events-none absolute inset-0 opacity-50" />}
            <div className="relative size-10 shrink-0 rounded-full bg-bg" />
            <div className="relative flex flex-1 flex-col gap-2">
              <div className="h-4 w-1/2 rounded bg-bg" />
              <div className="h-3 w-1/3 rounded bg-bg" />
            </div>
            <div className="relative h-4 w-14 rounded bg-bg" />
          </div>
        ))}
      </div>
    </RouteLoading>
  )
}
