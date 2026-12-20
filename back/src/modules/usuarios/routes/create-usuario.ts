import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { errorResponseSchema } from '../../../shared/http/error-schemas.js'
import type { RequireAuth } from '../../auth/hooks/require-auth.js'
import {
  createUsuarioBodySchema,
  createUsuarioResponseSchema,
} from '../schemas.js'
import type { CreateUsuario } from '../use-cases/create-usuario.js'

interface CreateUsuarioRouteOptions {
  createUsuario: CreateUsuario
  requireAuth: RequireAuth
}

export const createUsuarioRoute: FastifyPluginAsyncZod<
  CreateUsuarioRouteOptions
> = async (app, { createUsuario, requireAuth }) => {
  app.post(
    '/usuarios',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Usuarios'],
        summary: 'Cria um usuário',
        description: 'Só ADM. A matrícula é única; a senha tem 8+ caracteres.',
        security: [{ cookieAuth: [] }],
        body: createUsuarioBodySchema,
        response: {
          201: createUsuarioResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
          409: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { usuario } = await createUsuario.execute(
        request.user,
        request.body,
      )

      return reply.status(201).send({ usuario })
    },
  )
}
