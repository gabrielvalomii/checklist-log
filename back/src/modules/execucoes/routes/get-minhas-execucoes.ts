import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getExecucoesResponseSchema } from '../schemas.js'
import type { GetMinhasExecucoes } from '../use-cases/get-minhas-execucoes.js'

interface GetMinhasExecucoesRouteOptions {
  getMinhasExecucoes: GetMinhasExecucoes
  requireAuth: RequireAuth
}

export const getMinhasExecucoesRoute: FastifyPluginAsyncZod<
  GetMinhasExecucoesRouteOptions
> = async (app, { getMinhasExecucoes, requireAuth }) => {
  app.get(
    '/execucoes',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Execucoes'],
        summary: 'Get my executions',
        description:
          'The executions saved by the logged-in person (employee number of the session), newest first.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getExecucoesResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { execucoes } = await getMinhasExecucoes.execute(
        request.user.employeeNumber,
      )

      return reply.status(200).send({ execucoes })
    },
  )
}
