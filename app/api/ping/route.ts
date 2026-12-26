import { PING_HEADER, PING_VALUE } from '@/lib/offline/ping'

export const dynamic = 'force-dynamic'

const HEADERS = { 'Cache-Control': 'no-store, max-age=0', [PING_HEADER]: PING_VALUE }

// Public liveness probe with no proxy, session or database access.
export function GET(): Response {
  return new Response(null, { status: 200, headers: HEADERS })
}

export const HEAD = GET
