import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import {
  type SessionConfig,
  sessionCookieOptions,
} from '../../../shared/http/session.js'
import { loginBodySchema, sessionResponseSchema } from '../schemas.js'
import type { Authenticate } from '../use-cases/authenticate.js'

interface LoginRouteOptions {
  authenticate: Authenticate
  session: SessionConfig
}

export const loginRoute: FastifyPluginAsyncZod<LoginRouteOptions> = async (
  app,
  { authenticate, session },
) => {
  app.post(
    '/auth/login',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Entra com matrícula e senha',
        description: 'Grava a sessão num cookie HttpOnly.',
        body: loginBodySchema,
        response: {
          200: sessionResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { user } = await authenticate.execute(request.body)

      // No token vai só o id; o resto é relido do banco a cada request
      const token = await reply.jwtSign({ sub: String(user.id) })
      reply.setCookie(session.cookieName, token, {
        ...sessionCookieOptions(session),
        maxAge: session.ttlSeconds,
      })

      return reply.status(200).send({ user })
    },
  )
}
