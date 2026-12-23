import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  checklistParamsSchema,
  getExecucoesResponseSchema,
} from '../schemas.js'
import type { GetExecucoes } from '../use-cases/get-execucoes.js'

interface GetExecucoesRouteOptions {
  getExecucoes: GetExecucoes
  requireAuth: RequireAuth
}

export const getExecucoesRoute: FastifyPluginAsyncZod<
  GetExecucoesRouteOptions
> = async (app, { getExecucoes, requireAuth }) => {
  app.get(
    '/checklists/:checklistId/execucoes',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Execucoes'],
        summary: 'Get the history of a checklist',
        description:
          'The executions of the checklist, newest first (404 if the checklist does not exist).',
        security: [{ cookieAuth: [] }],
        params: checklistParamsSchema,
        response: {
          200: getExecucoesResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { execucoes } = await getExecucoes.execute(
        request.params.checklistId,
      )

      return reply.status(200).send({ execucoes })
    },
  )
}
