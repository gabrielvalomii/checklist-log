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
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Checklists'],
        summary: 'Create a checklist',
        description:
          'Only CheckList administrators (ADMIN in portal.AppUserRole). The code must be unique and the sector must exist (404 otherwise). Version 1.0 is created with it and returned in versao.',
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
      const { code, nome, linha, sectorId } = request.body

      const { checklist, versao } = await createChecklist.execute({
        user: request.user,
        code,
        nome,
        linha,
        sectorId,
      })

      return reply.status(201).send({ checklist, versao })
    },
  )
}
