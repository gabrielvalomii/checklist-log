import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { checklistParamsSchema, getVersoesResponseSchema } from '../schemas.js'
import type { GetVersoes } from '../use-cases/get-versao.js'

// O que a rota recebe do app.ts: o use case e o hook de login
interface GetVersoesRouteOptions {
  getVersoes: GetVersoes
  requireAuth: RequireAuth
}

export const getVersoesRoute: FastifyPluginAsyncZod<
  GetVersoesRouteOptions
> = async (app, { getVersoes, requireAuth }) => {
  app.get(
    // A versão pertence a um checklist: o id dele vem na URL
    '/checklists/:checklistId/versoes',
    {
      preHandler: [requireAuth], // 401 sem sessão
      schema: {
        tags: ['Versoes'],
        summary: 'List the versions of a checklist',
        description:
          'Every version of the checklist, ordered by code (1, 2, 3...). Only one is active.',
        security: [{ cookieAuth: [] }],
        params: checklistParamsSchema,
        response: {
          200: getVersoesResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { versoes } = await getVersoes.execute(request.params.checklistId)

      return reply.status(200).send({ versoes })
    },
  )
}
