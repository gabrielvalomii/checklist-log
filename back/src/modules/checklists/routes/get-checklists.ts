import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  getChecklistsQuerySchema,
  getChecklistsResponseSchema,
} from '../schemas.js'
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
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Checklists'],
        summary: 'List the checklists of a sector',
        description:
          'Checklists of the sector given in ?sectorId=, ordered by name.',
        security: [{ cookieAuth: [] }],
        querystring: getChecklistsQuerySchema,
        response: {
          200: getChecklistsResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { checklists } = await getChecklists.execute(request.query.sectorId)

      return reply.status(200).send({ checklists })
    },
  )
}
