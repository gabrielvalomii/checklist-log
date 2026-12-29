import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  checklistParamsSchema,
  createExecucaoBodySchema,
  createExecucaoResponseSchema,
} from '../schemas.js'
import type { CreateExecucao } from '../use-cases/create-execucao.js'

interface CreateExecucaoRouteOptions {
  createExecucao: CreateExecucao
  requireAuth: RequireAuth
}

export const createExecucaoRoute: FastifyPluginAsyncZod<
  CreateExecucaoRouteOptions
> = async (app, { createExecucao, requireAuth }) => {
  app.post(
    '/checklists/:checklistId/execucoes',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Execucoes'],
        summary: 'Answer a checklist',
        description:
          'Anyone logged in. The whole sheet in one request: one answer (Conforme, Não conforme or Não aplicável, optional observation) per question of the ACTIVE version. Every question must be answered exactly once (400 otherwise). The inspector name and job title come from the company employees table (GET /funcionarios/me), not from the body. 409 if the checklist has no question yet.',
        security: [{ cookieAuth: [] }],
        params: checklistParamsSchema,
        body: createExecucaoBodySchema,
        response: {
          201: createExecucaoResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
          409: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { execucao } = await createExecucao.execute({
        checklistId: request.params.checklistId,
        employeeNumber: request.user.employeeNumber, // from the session cookie
        nomeLogin: request.user.displayName,
        respostas: request.body.respostas,
      })

      return reply.status(201).send({ execucao })
    },
  )
}