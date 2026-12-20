import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../hooks/require-auth.js'
import { sessionResponseSchema } from '../schemas.js'

interface GetMeRouteOptions {
  requireAuth: RequireAuth
}

export const getMeRoute: FastifyPluginAsyncZod<GetMeRouteOptions> = async (
  app,
  { requireAuth },
) => {
  app.get(
    '/auth/me',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Auth'],
        summary: 'Quem está logado',
        security: [{ cookieAuth: [] }],
        response: {
          200: sessionResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return reply.status(200).send({ user: request.user })
    },
  )
}
