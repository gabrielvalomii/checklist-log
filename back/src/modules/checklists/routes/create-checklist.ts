import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  createChecklistBodySchema,
  createChecklistResponseSchema,
} from '../schemas.js'
import type { CreateChecklist } from '../use-cases/create-checklist.js'

interface CreateChecklistRouteOptions {
  createChecklist: CreateChecklist
  requireAuth: RequireAuth
}

export const createChecklistRoute: FastifyPluginAsyncZod<
  CreateChecklistRouteOptions
> = async (app, { createChecklist, requireAuth }) => {
  app.post(
    '/checklists',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Checklists'],
        summary: 'Cria um checklist',
        description: 'Só ADM. O código é único. Cria junto a versão 1, ATIVA.',
        security: [{ cookieAuth: [] }],
        body: createChecklistBodySchema,
        response: {
          201: createChecklistResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
          409: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { checklist, versao } = await createChecklist.execute(
        request.user,
        request.body,
      )

      return reply.status(201).send({ checklist, versao })
    },
  )
}
