import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { checklistIdParamsSchema, versaoResponseSchema } from '../schemas.js'
import type { CreateVersao } from '../use-cases/create-versao.js'

interface CreateVersaoRouteOptions {
  createVersao: CreateVersao
  requireAuth: RequireAuth
}

export const createVersaoRoute: FastifyPluginAsyncZod<
  CreateVersaoRouteOptions
> = async (app, { createVersao, requireAuth }) => {
  app.post(
    '/checklists/:checklistId/versoes',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Versoes'],
        summary: 'Cria a próxima versão, já ativa',
        description: 'Só ADM. A versão que estava ativa vira INATIVA.',
        security: [{ cookieAuth: [] }],
        params: checklistIdParamsSchema,
        response: {
          201: versaoResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { versao } = await createVersao.execute(
        request.user,
        request.params.checklistId,
      )

      return reply.status(201).send({ versao })
    },
  )
}
