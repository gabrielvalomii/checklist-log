import cookie from '@fastify/cookie'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import fastify, { type FastifyServerOptions } from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import type { Container } from './container.js'
import { createRequireAuth } from './modules/auth/hooks/require-auth.js'
import { getMeRoute } from './modules/auth/routes/get-me.js'
import { loginRoute } from './modules/auth/routes/login.js'
import { logoutRoute } from './modules/auth/routes/logout.js'
import { createChecklistRoute } from './modules/checklists/routes/create-checklist.js'
import { getChecklistsRoute } from './modules/checklists/routes/get-checklists.js'
import { createPerguntaRoute } from './modules/perguntas/routes/create-pergunta.js'
import { getPerguntasRoute } from './modules/perguntas/routes/get-perguntas.js'
import { createPlantRoute } from './modules/plants/routes/create-plant.js'
import { getPlantsRoute } from './modules/plants/routes/get-plants.js'
import { createSetorRoute } from './modules/setores/routes/create-setor.js'
import { getSetoresRoute } from './modules/setores/routes/get-setores.js'
import { createUsuarioRoute } from './modules/usuarios/routes/create-usuario.js'
import { getUsuariosRoute } from './modules/usuarios/routes/get-usuarios.js'
import { ativarVersaoRoute } from './modules/versoes/routes/ativar-versao.js'
import { createVersaoRoute } from './modules/versoes/routes/create-versao.js'
import { getVersoesRoute } from './modules/versoes/routes/get-versoes.js'
import { registerDocs } from './shared/http/docs.js'
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js'
import type { SessionConfig } from './shared/http/session.js'

interface AppOptions {
  container: Container
  session: SessionConfig
  corsOrigins: string[]
  docsEnabled: boolean
  trustProxy: boolean
  logger: FastifyServerOptions['logger']
}

export async function buildApp({
  container,
  session,
  corsOrigins,
  docsEnabled,
  trustProxy,
  logger,
}: AppOptions) {
  const app = fastify({
    logger,
    trustProxy,
  }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)
  app.setErrorHandler(errorHandler)
  app.setNotFoundHandler(notFoundHandler)

  // O padrão do plugin é só GET, HEAD e POST
  await app.register(cors, {
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })

  // Sessão: o token JWT vai e volta num cookie
  await app.register(cookie)
  await app.register(jwt, {
    secret: session.jwtSecret,
    cookie: { cookieName: session.cookieName, signed: false },
    sign: { expiresIn: session.ttlSeconds },
  })

  if (docsEnabled) await registerDocs(app, { cookieName: session.cookieName })

  const requireAuth = createRequireAuth(container.getAuthenticatedUser)

  // Públicas (sem login)
  await app.register(loginRoute, {
    authenticate: container.authenticate,
    session,
  })
  await app.register(logoutRoute, { session })

  // Com login. Quem pode fazer o quê é checado em cada use case (isAdmin)
  await app.register(getMeRoute, { requireAuth })
  await app.register(getPlantsRoute, {
    getPlants: container.getPlants,
    requireAuth,
  })
  await app.register(createPlantRoute, {
    createPlant: container.createPlant,
    requireAuth,
  })
  await app.register(getSetoresRoute, {
    getSetores: container.getSetores,
    requireAuth,
  })
  await app.register(createSetorRoute, {
    createSetor: container.createSetor,
    requireAuth,
  })
  await app.register(getUsuariosRoute, {
    getUsuarios: container.getUsuarios,
    requireAuth,
  })
  await app.register(createUsuarioRoute, {
    createUsuario: container.createUsuario,
    requireAuth,
  })
  await app.register(getChecklistsRoute, {
    getChecklists: container.getChecklists,
    requireAuth,
  })
  await app.register(createChecklistRoute, {
    createChecklist: container.createChecklist,
    requireAuth,
  })
  await app.register(getVersoesRoute, {
    getVersoes: container.getVersoes,
    requireAuth,
  })
  await app.register(createVersaoRoute, {
    createVersao: container.createVersao,
    requireAuth,
  })
  await app.register(ativarVersaoRoute, {
    ativarVersao: container.ativarVersao,
    requireAuth,
  })
  await app.register(getPerguntasRoute, {
    getPerguntas: container.getPerguntas,
    requireAuth,
  })
  await app.register(createPerguntaRoute, {
    createPergunta: container.createPergunta,
    requireAuth,
  })

  return app
}
