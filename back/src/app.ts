import cookie from '@fastify/cookie'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import rateLimit from '@fastify/rate-limit'
import fastify, { type FastifyServerOptions } from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { TooManyLoginAttemptsError } from './_errors/auth-errors/too-many-login-attempts-error.js'
import type { Container } from './container.js'
import { createRequireAuth } from './modules/auth/hooks/require-auth.js'
import { authRoutes } from './modules/auth/routes.js'
import { createChecklistRoute } from './modules/checklists/routes/create-checklist.js'
import { getChecklistRoute } from './modules/checklists/routes/get-checklist.js'
import { getChecklistsRoute } from './modules/checklists/routes/get-checklists.js'
import { updateChecklistRoute } from './modules/checklists/routes/update-checklist.js'
import { createExecucaoRoute } from './modules/execucoes/routes/create-execucao.js'
import { getExecucaoRoute } from './modules/execucoes/routes/get-execucao.js'
import { getExecucoesRoute } from './modules/execucoes/routes/get-execucaos.js'
import { getMinhasExecucoesRoute } from './modules/execucoes/routes/get-minhas-execucoes.js'
import { getFuncionarioLogadoRoute } from './modules/funcionarios/routes/get-funcionario-logado.js'
import { healthRoutes } from './modules/health/routes.js'
import { getPlantsRoute } from './modules/plants/routes/get-plants.js'
import { getSectorsRoute } from './modules/sectors/routes/get-sectors.js'
import { registerDocs } from './shared/http/docs.js'
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js'
import { createRequireAllowedOrigin } from './shared/http/require-allowed-origin.js'
import type { SessionConfig } from './shared/http/session.js'

export interface AppOptions {
  container: Container
  session: SessionConfig
  corsOrigins: string[]
  loginRateLimit: number
  docsEnabled: boolean
  trustProxy: boolean
  checkDatabase: () => Promise<void>
  logger: FastifyServerOptions['logger']
}

export async function buildApp({
  container,
  session,
  corsOrigins,
  loginRateLimit,
  docsEnabled,
  trustProxy,
  checkDatabase,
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

  // credentials: true lets the browser send the session cookie cross-origin
  // methods: o padrão do @fastify/cors é só GET, HEAD e POST. Sem PUT,
  // PATCH e DELETE aqui, o navegador barra essas requests no preflight
  // (OPTIONS) e elas nem chegam às rotas
  await app.register(cors, {
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
  app.addHook('onRequest', createRequireAllowedOrigin(corsOrigins))

  await app.register(cookie)
  await app.register(jwt, {
    secret: session.jwtSecret,
    cookie: { cookieName: session.cookieName, signed: false },
    sign: { expiresIn: session.ttlSeconds },
  })
  // global: false → only routes with `config.rateLimit` are limited
  await app.register(rateLimit, {
    global: false,
    errorResponseBuilder: () => new TooManyLoginAttemptsError(),
  })

  if (docsEnabled) await registerDocs(app, { cookieName: session.cookieName })

  const requireAuth = createRequireAuth(container.getAuthenticatedUser)

  // Public (no login)
  await app.register(healthRoutes, { checkDatabase })
  await app.register(authRoutes, {
    authenticateWithMyhd: container.authenticateWithMyhd,
    authenticateWithActiveDirectory: container.authenticateWithActiveDirectory,
    requireAuth,
    session,
    loginRateLimit,
  })

  // Logged in (permission checked in each use case)
  await app.register(getPlantsRoute, {
    getPlants: container.getPlants,
    requireAuth,
  })
  await app.register(getSectorsRoute, {
    getSectors: container.getSectors,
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
  await app.register(getChecklistRoute, {
    getChecklist: container.getChecklist,
    requireAuth,
  })
  await app.register(updateChecklistRoute, {
    updateChecklist: container.updateChecklist,
    requireAuth,
  })
  await app.register(createExecucaoRoute, {
    createExecucao: container.createExecucao,
    requireAuth,
  })
  await app.register(getExecucoesRoute, {
    getExecucoes: container.getExecucoes,
    requireAuth,
  })
  await app.register(getExecucaoRoute, {
    getExecucao: container.getExecucao,
    requireAuth,
  })
  await app.register(getMinhasExecucoesRoute, {
    getMinhasExecucoes: container.getMinhasExecucoes,
    requireAuth,
  })
  await app.register(getFuncionarioLogadoRoute, {
    getFuncionarioLogado: container.getFuncionarioLogado,
    requireAuth,
  })

  return app
}
