import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  checklistParamsSchema,
  createVersaoBodySchema,
  createVersaoResponseSchema,
} from '../schemas.js'
import type { CreateVersao } from '../use-cases/create-versao.js'

// O que a rota recebe do app.ts: o use case e o hook de login
interface CreateVersaoRouteOptions {
  createVersao: CreateVersao
  requireAuth: RequireAuth
}

export const createVersaoRoute: FastifyPluginAsyncZod<
  CreateVersaoRouteOptions
> = async (app, { createVersao, requireAuth }) => {
  app.post(
    // A versão pertence a um checklist: o id dele vem na URL
    '/checklists/:checklistId/versoes',
    {
      preHandler: [requireAuth], // 401 sem sessão
      schema: {
        tags: ['Versoes'],
        summary: 'Create a version of a checklist',
        description:
          'Only CheckList administrators. The code must be unique within the checklist.',
        security: [{ cookieAuth: [] }],
        params: checklistParamsSchema,
        body: createVersaoBodySchema,
        response: {
          201: createVersaoResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          409: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      // Já validados pelo zod: checklistId é number, codigo e status são texto
      const { checklistId } = request.params
      const { codigo } = request.body

      const { versao } = await createVersao.execute({
        user: request.user,
        checklistId,
        codigo,
        status: 'active',
      })

      return reply.status(201).send({ versao })
    },
  )
}
