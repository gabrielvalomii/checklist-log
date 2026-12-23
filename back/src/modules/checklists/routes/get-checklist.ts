import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  getChecklistParamsSchema,
  getChecklistResponseSchema,
} from '../schemas.js'
import type { GetChecklist } from '../use-cases/get-checklist.js'

interface GetChecklistRouteOptions {
  getChecklist: GetChecklist
  requireAuth: RequireAuth
}

export const getChecklistRoute: FastifyPluginAsyncZod<
  GetChecklistRouteOptions
> = async (app, { getChecklist, requireAuth }) => {
  app.get(
    '/checklists/:checklistId',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Checklists'],
        summary: 'Get one checklist with its titles and questions',
        description:
          'The checklist with its active version: titles in order, each with its questions in order (versao null while it has none). Everything the screen needs to answer or edit, in one request. 404 if the checklist does not exist.',
        security: [{ cookieAuth: [] }],
        params: getChecklistParamsSchema,
        response: {
          200: getChecklistResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { checklist, versao, titulos } = await getChecklist.execute(
        request.params.checklistId,
      )

      return reply.status(200).send({ checklist, versao, titulos })
    },
  )
}
