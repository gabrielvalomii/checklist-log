import swagger from '@fastify/swagger'
import scalar from '@scalar/fastify-api-reference'
import type { FastifyInstance } from 'fastify'
import {
  jsonSchemaTransform,
  jsonSchemaTransformObject,
} from 'fastify-type-provider-zod'

interface DocsOptions {
  cookieName: string
}

// Precisa ser registrado antes das rotas para o swagger enxergá-las
export async function registerDocs(
  app: FastifyInstance,
  { cookieName }: DocsOptions,
) {
  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: { title: 'API Checklist', version: '0.1.0' },
      // Rotas protegidas declaram security: [{ cookieAuth: [] }]. Faça o
      // POST /auth/login no /docs e o navegador guarda o cookie.
      components: {
        securitySchemes: {
          cookieAuth: { type: 'apiKey', in: 'cookie', name: cookieName },
        },
      },
    },
    transform: jsonSchemaTransform,
    transformObject: jsonSchemaTransformObject,
  })

  await app.register(scalar, { routePrefix: '/docs' })
}
