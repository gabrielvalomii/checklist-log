import type { CookieSerializeOptions } from '@fastify/cookie'
import type { SessionUser } from '../../modules/auth/session-user.js'

export interface SessionConfig {
  jwtSecret: string
  cookieName: string
  ttlSeconds: number
  // true em produção: o cookie só trafega por HTTPS
  secureCookie: boolean
}

// As mesmas opções para gravar e apagar o cookie, senão o navegador o mantém
export function sessionCookieOptions(
  config: SessionConfig,
): CookieSerializeOptions {
  return {
    httpOnly: true, // o JavaScript da página não lê o token
    secure: config.secureCookie,
    sameSite: 'lax', // não vai em POST vindo de outro site (CSRF)
    path: '/',
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    // Dentro do token vai só o id do usuário
    payload: { sub: string }
    // O que o requireAuth coloca em request.user
    user: SessionUser
  }
}
