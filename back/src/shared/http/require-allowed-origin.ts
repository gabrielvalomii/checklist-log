import type { FastifyRequest } from 'fastify'
import { OriginNotAllowedError } from '../../_errors/auth-errors/origin-not-allowed-error.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

// CSRF defense in depth. SameSite=Lax keeps the cookie off cross-site POSTs,
// but not off other origins of the same site (another *.example.com app).
// Browsers always send Origin on those, so writes from unknown origins fail.
export function createRequireAllowedOrigin(allowedOrigins: string[]) {
  return async (request: FastifyRequest) => {
    const origin = request.headers.origin
    if (SAFE_METHODS.has(request.method)) return
    if (!origin || allowedOrigins.includes(origin)) return
    // Same origin as the API itself, e.g. the /docs page. Another site cannot
    // fake the Origin header, so this does not weaken the CSRF defense.
    // (request.protocol/host follow X-Forwarded-* only when TRUST_PROXY=true)
    if (origin === `${request.protocol}://${request.host}`) return

    throw new OriginNotAllowedError()
  }
}
