// Match the previous Vercel edge default on Futari's production host.
export const PRODUCTION_HOST = 'futari.southern-light.dev'
export const HSTS = 'max-age=63072000'
export const NOINDEX = 'noindex'

export function applyWorkerSecurityHeaders(request: Request, response: Response): Response {
  const { hostname } = new URL(request.url)
  if (hostname !== PRODUCTION_HOST && !hostname.endsWith('.workers.dev')) return response

  // Redirects and binding responses can have immutable headers. Keep the
  // original status, streaming body and existing headers, including cookies.
  const secured = new Response(response.body, response)
  if (hostname === PRODUCTION_HOST) {
    secured.headers.set('Strict-Transport-Security', HSTS)
  } else {
    const robots = secured.headers.get('X-Robots-Tag')
    if (!robots?.split(',').some((value) => value.trim().toLowerCase() === NOINDEX)) {
      secured.headers.append('X-Robots-Tag', NOINDEX)
    }
  }
  return secured
}
