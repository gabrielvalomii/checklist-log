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
        summary: 'Create a checklist with its titles and questions',
        description:
          'Only CheckList administrators (ADMIN in portal.AppUserRole). The sector must exist (404 otherwise). tipoInspecao: SEMANAL, MENSAL, ANUAL or POS_IMPACTO. titulos: at least one, each with at least one question (version 1). Everything is saved in one transaction.',
        security: [{ cookieAuth: [] }],
        body: createChecklistBodySchema,
        response: {
          201: createChecklistResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { nome, sectorId, tipoInspecao, linha, titulos } = request.body

      const { checklist } = await createChecklist.execute({
        user: request.user,
        nome,
        sectorId,
        tipoInspecao,
        linha,
        titulos,
      })

      return reply.status(201).send({ checklist })
    },
  )
}
