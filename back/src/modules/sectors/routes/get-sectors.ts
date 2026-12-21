import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getSectorsResponseSchema } from '../schemas.js'
import type { GetSectors } from '../use-cases/get-sectors.js'

interface GetSectorsRouteOptions {
  getSectors: GetSectors
  requireAuth: RequireAuth
}

export const getSectorsRoute: FastifyPluginAsyncZod<
  GetSectorsRouteOptions
> = async (app, { getSectors, requireAuth }) => {
  app.get(
    '/sectors',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Sectors'],
        summary: 'List the sectors',
        description:
          'Sectors registered by hand in checklist.Sector (Segurança, Qualidade...), ordered by id.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getSectorsResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (_request, reply) => {
      const { sectors } = await getSectors.execute()

      return reply.status(200).send({ sectors })
    },
  )
}
