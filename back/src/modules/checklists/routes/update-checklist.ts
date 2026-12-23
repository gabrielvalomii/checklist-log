import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  getChecklistParamsSchema,
  updateChecklistBodySchema,
  updateChecklistResponseSchema,
} from '../schemas.js'
import type { UpdateChecklist } from '../use-cases/update-checklist.js'

interface UpdateChecklistRouteOptions {
  updateChecklist: UpdateChecklist
  requireAuth: RequireAuth
}

export const updateChecklistRoute: FastifyPluginAsyncZod<
  UpdateChecklistRouteOptions
> = async (app, { updateChecklist, requireAuth }) => {
  app.put(
    '/checklists/:checklistId',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Checklists'],
        summary: 'Edit a checklist (the whole form)',
        description:
          'Only CheckList administrators. The same body as the create. If nobody answered the active version, it is replaced in place (versaoNova false); if it has answers, the form becomes a new version (versaoNova true) and the old one stays for the history. Everything in one transaction.',
        security: [{ cookieAuth: [] }],
        params: getChecklistParamsSchema,
        body: updateChecklistBodySchema,
        response: {
          200: updateChecklistResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { nome, sectorId, tipoInspecao, linha, titulos } = request.body

      const result = await updateChecklist.execute({
        user: request.user,
        checklistId: request.params.checklistId,
        nome,
        sectorId,
        tipoInspecao,
        linha,
        titulos,
      })

      return reply.status(200).send(result)
    },
  )
}
