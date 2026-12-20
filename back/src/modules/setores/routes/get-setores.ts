import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getSetoresQuerySchema, getSetoresResponseSchema } from '../schemas.js'
import type { GetSetores } from '../use-cases/get-setores.js'

interface GetSetoresRouteOptions {
  getSetores: GetSetores
  requireAuth: RequireAuth
}

export const getSetoresRoute: FastifyPluginAsyncZod<
  GetSetoresRouteOptions
> = async (app, { getSetores, requireAuth }) => {
  app.get(
    '/setores',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Setores'],
        summary: 'Lista os setores',
        description: 'Ordenados por nome. Com ?plantId=, só os dessa planta.',
        security: [{ cookieAuth: [] }],
        querystring: getSetoresQuerySchema,
        response: {
          200: getSetoresResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { setores } = await getSetores.execute(request.query)

      return reply.status(200).send({ setores })
    },
  )
}
