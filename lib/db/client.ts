import { getCloudflareContext } from '@opennextjs/cloudflare'
import { after } from 'next/server'
import { IS_WORKERS_BUILD } from '@/lib/deployEnv'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'
import { installDbErrorSanitizer } from './sanitizingQuery'

// #1453 — every query / transaction error is cleaned of bound values and row
// detail before any caller sees it. Must run before `db` is used; explicit
// because drizzle-orm is `sideEffects: false`.
installDbErrorSanitizer()

function createClient(url: string, workers: boolean) {
  return postgres(url, {
    // Supabase's transaction-mode Supavisor endpoint does not support prepared
    // statements. Hyperdrive is a separate setup with a different requirement.
    prepare: false,
    max: workers ? 2 : 5,
    idle_timeout: 20,
    max_lifetime: 60 * 30,
    connect_timeout: 10,
    // #1453 — Postgres notices can quote sensitive row values.
    onnotice: (notice) => {
      console.log('[postgres notice]', {
        severity: notice.severity,
        code: notice.code,
        routine: notice.routine,
      })
    },
  })
}

function connect(url: string, workers: boolean) {
  const client = createClient(url, workers)
  return { client, orm: drizzle(client, { schema }) }
}

type Connection = ReturnType<typeof connect>
// Keep the Node/Vercel pool; postgres.js opens sockets only on first query.
const nodeConnection = IS_WORKERS_BUILD ? undefined : connect(process.env.DATABASE_URL!, false)
const workerConnections = new WeakMap<object, Connection>()

function currentDb(): Connection['orm'] {
  if (nodeConnection) return nodeConnection.orm

  const { ctx, env } = getCloudflareContext()
  const current = workerConnections.get(ctx)
  if (current) return current.orm

  const url = (env as CloudflareEnv & { DATABASE_URL?: string }).DATABASE_URL
  if (!url) throw new Error('Missing DATABASE_URL Worker secret')

  const connection = connect(url, true)
  // OpenNext maps Next's waitUntil to the Worker context. Close after streaming
  // and server actions finish, including when Next renders an error or redirect.
  after(async () => {
    workerConnections.delete(ctx)
    try {
      await connection.client.end({ timeout: 2 })
    } catch {
      console.warn('Postgres request connection cleanup failed')
    }
  })
  workerConnections.set(ctx, connection)
  return connection.orm
}

// Resolve the connection at first use so existing callers keep their Drizzle
// API. Bind methods to the selected ORM instance, including transaction().
export const db = new Proxy({} as Connection['orm'], {
  get(_target, key) {
    const orm = currentDb()
    const value = Reflect.get(orm, key, orm)
    return typeof value === 'function' ? value.bind(orm) : value
  },
})
