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

const description = `API do CheckList.

## Como testar por aqui

1. Abra **Auth → Log in with employee number and PIN** e envie a matrícula e
   o PIN. Em desenvolvimento, com \`AUTH_DEV_MODE=true\`, qualquer matrícula
   entra com o \`AUTH_DEV_PASSWORD\`.
2. A sessão volta num cookie \`HttpOnly\` e o navegador passa a mandá-lo
   sozinho: as rotas com cadeado já funcionam nesta página.
3. **Auth → Log out** encerra a sessão.

## Erros

Toda resposta de erro tem o formato \`{ "error": { "code", "message" } }\`.
\`details\` só aparece em erro de validação (400).`

// Must be registered before the routes so @fastify/swagger collects them.
// The OpenAPI document is generated from the Zod schemas of each route; the
// JSON is served at /docs/openapi.json.
export async function registerDocs(
  app: FastifyInstance,
  { cookieName }: DocsOptions,
) {
  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'API CheckList',
        version: '0.1.0',
        description,
      },
      tags: [
        { name: 'Health', description: 'Estado do processo e do banco.' },
        {
          name: 'Auth',
          description: 'Login (MyHD ou conta de rede), sessão e logout.',
        },
        {
          name: 'Plants',
          description: 'Plantas ligadas ao CheckList no portal.',
        },
        {
          name: 'Sectors',
          description: 'Setores (Segurança, Qualidade...), cadastrados à mão.',
        },
        {
          name: 'Checklists',
          description: 'Cadastro de checklists.',
        },
        {
          name: 'Execucoes',
          description:
            'Checklists respondidos (conforme, não conforme, não aplicável) e o histórico de cada um.',
        },
        {
          name: 'Funcionarios',
          description:
            'Nome e cargo de quem está logado, lidos da tabela de funcionários da empresa.',
        },
      ],
      // Protected routes declare `security: [{ cookieAuth: [] }]`.
      components: {
        securitySchemes: {
          cookieAuth: {
            type: 'apiKey',
            in: 'cookie',
            name: cookieName,
            description:
              'Sessão criada por POST /auth/login/myhd ou /auth/login/ad.',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
    transformObject: jsonSchemaTransformObject,
  })

  await app.register(scalar, {
    routePrefix: '/docs',
    configuration: {
      title: 'API CheckList',
      theme: 'default',
      layout: 'modern',
      // No font download from a CDN (corporate network)
      withDefaultFonts: false,
      hideClientButton: true,
      defaultOpenAllTags: true,
    },
  })
}
