import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getPlantsResponseSchema } from '../schemas.js'
import type { GetPlants } from '../use-cases/get-plants.js'

interface GetPlantsRouteOptions {
  getPlants: GetPlants
  requireAuth: RequireAuth
}

export const getPlantsRoute: FastifyPluginAsyncZod<
  GetPlantsRouteOptions
> = async (app, { getPlants, requireAuth }) => {
  app.get(
    '/plants',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Plants'],
        summary: 'List the plants',
        description:
          'Plants linked to the CheckList in the portal (portal.AppPlant), active in core and in the link, ordered by name.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getPlantsResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (_request, reply) => {
      const { plants } = await getPlants.execute()

      return reply.status(200).send({ plants })
    },
  )
}
