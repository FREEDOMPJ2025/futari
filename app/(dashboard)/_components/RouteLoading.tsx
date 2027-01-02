import type { ReactNode } from 'react'
import { LoadingStatus } from './LoadingStatus'

export function RouteLoading({ children, navigation }: { children: ReactNode; navigation?: ReactNode }) {
  return (
    <div className="relative min-h-dvh bg-bg pb-[var(--bottom-nav-offset)]">
      <LoadingStatus />
      <div aria-busy="true">
        <div aria-hidden="true">{children}</div>
      </div>
      {navigation ?? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-nav mx-auto min-h-[calc(64px+env(safe-area-inset-bottom))] max-w-md border-t border-hairline bg-surface pb-[env(safe-area-inset-bottom)]"
        >
          <div className="h-16" />
        </div>
      )}
    </div>
  )
}
