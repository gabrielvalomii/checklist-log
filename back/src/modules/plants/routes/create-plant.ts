import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { createPlantBodySchema, createPlantResponseSchema } from '../schemas.js'
import type { CreatePlant } from '../use-cases/create-plant.js'

interface CreatePlantRouteOptions {
  createPlant: CreatePlant
  requireAuth: RequireAuth
}

export const createPlantRoute: FastifyPluginAsyncZod<
  CreatePlantRouteOptions
> = async (app, { createPlant, requireAuth }) => {
  app.post(
    '/plants',
    {
      // Desliga a validação automática: quem valida é o parse, lá embaixo
      preHandler: [requireAuth], // 401 sem login
      validatorCompiler: () => (value) => ({ value }),
      schema: {
        tags: ['Plants'],
        summary: 'Cria uma planta',
        description: 'Só ADM.',
        security: [{ cookieAuth: [] }],
        body: createPlantBodySchema, // aqui só para aparecer no /docs
        response: {
          201: createPlantResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          409: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const data = createPlantBodySchema.parse(request.body)

      const { plant } = await createPlant.execute(request.user, data)

      return reply.status(201).send({ plant })
    },
  )
}
