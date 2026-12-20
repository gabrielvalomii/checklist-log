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
      preHandler: [requireAuth],
      schema: {
        tags: ['Plants'],
        summary: 'Lista as plantas',
        description: 'Todas as plantas, ordenadas por nome.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getPlantsResponseSchema,
          401: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (_request, reply) => {
      const { plants } = await getPlants.execute()

      return reply.status(200).send({ plants })
    },
  )
}
