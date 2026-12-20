import { buildApp } from './app.js'
import { createContainer } from './container.js'
import { connectDatabase } from './db/index.js'
import { env } from './shared/env.js'
import { loggerOptions } from './shared/logger.js'

// Falha cedo: sem banco a API não sobe
const database = await connectDatabase(env)

const app = await buildApp({
  container: createContainer(database.db),
  session: {
    jwtSecret: env.JWT_SECRET,
    cookieName: env.AUTH_COOKIE_NAME,
    ttlSeconds: env.SESSION_TTL_HOURS * 3600,
    secureCookie: env.NODE_ENV === 'production',
  },
  corsOrigins: env.CORS_ORIGINS,
  docsEnabled: env.DOCS_ENABLED,
  trustProxy: env.TRUST_PROXY,
  logger: loggerOptions(env),
})

app.addHook('onClose', () => database.close())

async function shutdown() {
  await app.close()
  process.exit(0)
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

await app.listen({ host: env.HOST, port: env.PORT })

if (env.DOCS_ENABLED) {
  app.log.info(`Documentação em http://localhost:${env.PORT}/docs`)
}
