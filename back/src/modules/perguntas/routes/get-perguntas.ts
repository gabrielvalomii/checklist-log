import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getPerguntasResponseSchema, versaoIdParamsSchema } from '../schemas.js'
import type { GetPerguntas } from '../use-cases/get-perguntas.js'

interface GetPerguntasRouteOptions {
  getPerguntas: GetPerguntas
  requireAuth: RequireAuth
}

export const getPerguntasRoute: FastifyPluginAsyncZod<
  GetPerguntasRouteOptions
> = async (app, { getPerguntas, requireAuth }) => {
  app.get(
    '/versoes/:versaoId/perguntas',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Perguntas'],
        summary: 'Lista as perguntas de uma versão',
        description: 'Na ordem em que aparecem no checklist.',
        security: [{ cookieAuth: [] }],
        params: versaoIdParamsSchema,
        response: {
          200: getPerguntasResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { perguntas } = await getPerguntas.execute(request.params.versaoId)

      return reply.status(200).send({ perguntas })
    },
  )
}
