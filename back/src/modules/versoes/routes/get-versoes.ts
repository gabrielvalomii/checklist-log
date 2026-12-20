import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  checklistIdParamsSchema,
  getVersoesResponseSchema,
} from '../schemas.js'
import type { GetVersoes } from '../use-cases/get-versoes.js'

interface GetVersoesRouteOptions {
  getVersoes: GetVersoes
  requireAuth: RequireAuth
}

export const getVersoesRoute: FastifyPluginAsyncZod<
  GetVersoesRouteOptions
> = async (app, { getVersoes, requireAuth }) => {
  app.get(
    '/checklists/:checklistId/versoes',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Versoes'],
        summary: 'Lista as versões de um checklist',
        description: 'Da mais nova para a mais antiga.',
        security: [{ cookieAuth: [] }],
        params: checklistIdParamsSchema,
        response: {
          200: getVersoesResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { versoes } = await getVersoes.execute(
        request.user,
        request.params.checklistId,
      )

      return reply.status(200).send({ versoes })
    },
  )
}
