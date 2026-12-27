import openNext from './.open-next/worker.js'
import { applyWorkerSecurityHeaders } from './worker-security.ts'

export * from './.open-next/worker.js'

const worker = {
  ...openNext,
  async fetch(request, env, ctx) {
    const response = await openNext.fetch(request, env, ctx)
    return applyWorkerSecurityHeaders(request, response)
  },
}

export default worker
