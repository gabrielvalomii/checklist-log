import type { FastifyRequest } from 'fastify'
import { UnauthorizedError } from '../../../_errors/auth-errors/unauthorized-error.js'
import type { GetAuthenticatedUser } from '../use-cases/get-authenticated-user.js'

export type RequireAuth = (request: FastifyRequest) => Promise<void>

// preHandler das rotas protegidas: responde "quem é você" (401). "Pode fazer
// isso?" (403) fica em cada use case, com isAdmin.
export function createRequireAuth(
  getAuthenticatedUser: GetAuthenticatedUser,
): RequireAuth {
  return async (request) => {
    let usuarioId: number
    try {
      // Lê o token do cookie e confere a assinatura e a validade
      const payload = await request.jwtVerify<{ sub: string }>()
      usuarioId = Number(payload.sub)
    } catch {
      throw new UnauthorizedError()
    }

    const { user } = await getAuthenticatedUser.execute(usuarioId)
    request.user = user
  }
}
