import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import { getUsuariosResponseSchema } from '../schemas.js'
import type { GetUsuarios } from '../use-cases/get-usuarios.js'

interface GetUsuariosRouteOptions {
  getUsuarios: GetUsuarios
  requireAuth: RequireAuth
}

export const getUsuariosRoute: FastifyPluginAsyncZod<
  GetUsuariosRouteOptions
> = async (app, { getUsuarios, requireAuth }) => {
  app.get(
    '/usuarios',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Usuarios'],
        summary: 'Lista os usuários',
        description: 'Só ADM. Ordenados por nome.',
        security: [{ cookieAuth: [] }],
        response: {
          200: getUsuariosResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { usuarios } = await getUsuarios.execute(request.user)

      return reply.status(200).send({ usuarios })
    },
  )
}
