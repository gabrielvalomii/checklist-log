import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getFuncionarioLogadoResponseSchema } from '../schemas.js'
import type { GetFuncionarioLogado } from '../use-cases/get-funcionario-logado.js'

interface GetFuncionarioLogadoRouteOptions {
  getFuncionarioLogado: GetFuncionarioLogado
  requireAuth: RequireAuth
}

export const getFuncionarioLogadoRoute: FastifyPluginAsyncZod<
  GetFuncionarioLogadoRouteOptions
> = async (app, { getFuncionarioLogado, requireAuth }) => {
  app.get(
    '/funcionarios/me',
    {
      preHandler: [requireAuth], // 401 without a session
      schema: {
        tags: ['Funcionarios'],
        summary: 'Get my name and job title',
        description:
          'Name and job title of the logged-in person, from the company employees table (to show in the inspector fields). Missing from the table: the login name and cargo null.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getFuncionarioLogadoResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { funcionario } = await getFuncionarioLogado.execute({
        employeeNumber: request.user.employeeNumber,
        nomeLogin: request.user.displayName,
      })

      return reply.status(200).send({ funcionario })
    },
  )
}
