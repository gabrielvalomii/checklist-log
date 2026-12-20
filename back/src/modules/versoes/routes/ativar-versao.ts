import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { versaoIdParamsSchema, versaoResponseSchema } from '../schemas.js'
import type { AtivarVersao } from '../use-cases/ativar-versao.js'

interface AtivarVersaoRouteOptions {
  ativarVersao: AtivarVersao
  requireAuth: RequireAuth
}

export const ativarVersaoRoute: FastifyPluginAsyncZod<
  AtivarVersaoRouteOptions
> = async (app, { ativarVersao, requireAuth }) => {
  app.patch(
    '/versoes/:versaoId/ativar',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Versoes'],
        summary: 'Ativa uma versão',
        description: 'Só ADM. A versão que estava ativa vira INATIVA.',
        security: [{ cookieAuth: [] }],
        params: versaoIdParamsSchema,
        response: {
          200: versaoResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
          409: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { versao } = await ativarVersao.execute(
        request.user,
        request.params.versaoId,
      )

      return reply.status(200).send({ versao })
    },
  )
}
