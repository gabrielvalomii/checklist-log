import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { createSetorBodySchema, createSetorResponseSchema } from '../schemas.js'
import type { CreateSetor } from '../use-cases/create-setor.js'

interface CreateSetorRouteOptions {
  createSetor: CreateSetor
  requireAuth: RequireAuth
}

export const createSetorRoute: FastifyPluginAsyncZod<
  CreateSetorRouteOptions
> = async (app, { createSetor, requireAuth }) => {
  app.post(
    '/setores',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Setores'],
        summary: 'Cria um setor',
        description: 'Só ADM. O nome não se repete dentro da mesma planta.',
        security: [{ cookieAuth: [] }],
        body: createSetorBodySchema,
        response: {
          201: createSetorResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
          409: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { setor } = await createSetor.execute(request.user, request.body)

      return reply.status(201).send({ setor })
    },
  )
}
