import type { FastifyRequest } from 'fastify'
import { UnauthorizedError } from '../../../_errors/auth-errors/unauthorized-error.js'
import type { GetAuthenticatedUser } from '../use-cases/get-authenticated-user.js'

export type RequireAuth = (request: FastifyRequest) => Promise<void>

// preHandler for routes that need a logged-in user. It only answers "who are
// you?" (401); "may you do this?" (403) stays in each use case.
//
//   app.get('/plants', { preHandler: [requireAuth] }, async (request) => {
//     request.user.employeeNumber // roles read live from the portal
//   })
export function createRequireAuth(
  getAuthenticatedUser: GetAuthenticatedUser,
): RequireAuth {
  return async (request) => {
    let employeeNumber: string
    let name: string
    try {
      // Reads the token from the session cookie and checks signature + expiry
      const payload = await request.jwtVerify<{ sub: string; name?: string }>({
        onlyCookie: true,
      })
      employeeNumber = payload.sub
      // Tokens from before the real login had no name
      name = payload.name ?? payload.sub
    } catch {
      throw new UnauthorizedError()
    }

    const { user } = await getAuthenticatedUser.execute({
      employeeNumber,
      name,
    })
    request.user = user
  }
}
