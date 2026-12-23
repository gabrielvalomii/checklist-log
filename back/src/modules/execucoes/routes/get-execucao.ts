import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { execucaoParamsSchema, getExecucaoResponseSchema } from '../schemas.js'
import type { GetExecucao } from '../use-cases/get-execucao.js'

interface GetExecucaoRouteOptions {
  getExecucao: GetExecucao
  requireAuth: RequireAuth
}

export const getExecucaoRoute: FastifyPluginAsyncZod<
  GetExecucaoRouteOptions
> = async (app, { getExecucao, requireAuth }) => {
  app.get(
    '/execucoes/:execucaoId',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Execucoes'],
        summary: 'Get one execution with its answers',
        description:
          'Each answer comes with the title and the exact text of the question of the version that was answered (404 if the execution does not exist).',
        security: [{ cookieAuth: [] }],
        params: execucaoParamsSchema,
        response: {
          200: getExecucaoResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { execucao, respostas } = await getExecucao.execute(
        request.params.execucaoId,
      )

      return reply.status(200).send({ execucao, respostas })
    },
  )
}
