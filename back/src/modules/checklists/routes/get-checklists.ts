import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getChecklistsResponseSchema } from '../schemas.js'
import type { GetChecklists } from '../use-cases/get-checklists.js'

interface GetChecklistsRouteOptions {
  getChecklists: GetChecklists
  requireAuth: RequireAuth
}

export const getChecklistsRoute: FastifyPluginAsyncZod<
  GetChecklistsRouteOptions
> = async (app, { getChecklists, requireAuth }) => {
  app.get(
    '/checklists',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Checklists'],
        summary: 'Lista os checklists',
        description: 'ADM vê todos; USER, só os do próprio setor.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getChecklistsResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { checklists } = await getChecklists.execute(request.user)

      return reply.status(200).send({ checklists })
    },
  )
}
