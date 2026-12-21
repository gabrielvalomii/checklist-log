import type { CookieSerializeOptions } from '@fastify/cookie'
import type { SessionUser } from '../../modules/auth/session-user.js'

export interface SessionConfig {
  jwtSecret: string
  cookieName: string
  ttlSeconds: number
  // true in production: the cookie is only sent over HTTPS
  secureCookie: boolean
}

// Same options to set and to clear the cookie, otherwise the browser keeps it.
export function sessionCookieOptions(
  config: SessionConfig,
): CookieSerializeOptions {
  return {
    httpOnly: true, // JavaScript in the page cannot read the token
    secure: config.secureCookie,
    sameSite: 'lax', // not sent on cross-site POSTs (CSRF)
    path: '/',
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    // What goes inside the token: the employee number and the name from the
    // login source. Roles are read from the portal on every request, so
    // changes apply without logging in again.
    payload: { sub: string; name?: string }
    // What requireAuth puts in request.user
    user: SessionUser
  }
}
