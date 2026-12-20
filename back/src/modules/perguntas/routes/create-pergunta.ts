import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  createPerguntaBodySchema,
  createPerguntaResponseSchema,
  versaoIdParamsSchema,
} from '../schemas.js'
import type { CreatePergunta } from '../use-cases/criate-perguntas.js'

interface CreatePerguntaRouteOptions {
  createPergunta: CreatePergunta
  requireAuth: RequireAuth
}

export const createPerguntaRoute: FastifyPluginAsyncZod<
  CreatePerguntaRouteOptions
> = async (app, { createPergunta, requireAuth }) => {
  app.post(
    '/versoes/:versaoId/perguntas',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Perguntas'],
        summary: 'Cria uma pergunta na versão',
        description: 'Só ADM.',
        security: [{ cookieAuth: [] }],
        params: versaoIdParamsSchema,
        body: createPerguntaBodySchema,
        response: {
          201: createPerguntaResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      // A versão vem da URL; o resto, do body. Junta os dois para o use case
      const pergunta = await createPergunta.execute(request.user, {
        ...request.body,
        versaoid: request.params.versaoId,
      })

      return reply.status(201).send({ pergunta })
    },
  )
}
