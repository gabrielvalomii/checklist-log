import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import {
  type SessionConfig,
  sessionCookieOptions,
} from '../../../shared/http/session.js'

interface LogoutRouteOptions {
  session: SessionConfig
}

export const logoutRoute: FastifyPluginAsyncZod<LogoutRouteOptions> = async (
  app,
  { session },
) => {
  app.post(
    '/auth/logout',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Sai (apaga o cookie da sessão)',
      },
    },
    async (_request, reply) => {
      reply.clearCookie(session.cookieName, sessionCookieOptions(session))

      return reply.status(204).send()
    },
  )
}
