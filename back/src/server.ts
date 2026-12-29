import { buildApp } from './app.js'
import { createContainer } from './container.js'
import { connectDatabase } from './db/index.js'
import type { ActiveDirectoryConfig } from './providers/auth/active-directory-auth-provider.js'
import { env } from './shared/env.js'
import { loggerOptions } from './shared/logger.js'

// Domain login is enabled only when the four required LDAP variables are set
function activeDirectoryConfig(): ActiveDirectoryConfig | undefined {
  const { LDAP_URL, LDAP_BASE_DN, LDAP_BIND_DN, LDAP_BIND_PASSWORD } = env
  if (!LDAP_URL || !LDAP_BASE_DN || !LDAP_BIND_DN || !LDAP_BIND_PASSWORD) {
    return undefined
  }
  return {
    url: LDAP_URL,
    baseDn: LDAP_BASE_DN,
    bindDn: LDAP_BIND_DN,
    bindPassword: LDAP_BIND_PASSWORD,
    userSearchFilter: env.LDAP_USER_SEARCH_FILTER,
    tlsMode: env.LDAP_TLS_MODE,
    tlsRejectUnauthorized: env.LDAP_TLS_REJECT_UNAUTHORIZED,
  }
}

// Falha cedo: sem banco a API não sobe
const database = await connectDatabase({
  server: env.DB_SERVER,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  encrypt: env.DB_ENCRYPT,
  trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
})

// Company employees table: its own connection (another login, maybe another
// database). Read only
const funcionariosDatabase = await connectDatabase({
  server: env.FUNCIONARIOS_DB_SERVER ?? env.DB_SERVER,
  port: env.FUNCIONARIOS_DB_PORT ?? env.DB_PORT,
  database: env.FUNCIONARIOS_DB_NAME ?? env.DB_NAME,
  user: env.FUNCIONARIOS_DB_USER ?? env.DB_USER,
  password: env.FUNCIONARIOS_DB_PASSWORD ?? env.DB_PASSWORD,
  encrypt: env.DB_ENCRYPT,
  trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
})

const container = createContainer(database.db, funcionariosDatabase.db, {
  portalAppId: env.PORTAL_APP_ID,
  rolesCacheTtlMs: env.AUTH_ROLES_CACHE_SECONDS * 1000,
  myhd: { url: env.MYHD_URL, aplicacion: env.MYHD_APLICACION },
  devMyhdPassword: env.AUTH_DEV_MODE ? env.AUTH_DEV_PASSWORD : undefined,
  activeDirectory: activeDirectoryConfig(),
})

const app = await buildApp({
  container,
  session: {
    jwtSecret: env.JWT_SECRET,
    cookieName: env.AUTH_COOKIE_NAME,
    ttlSeconds: env.SESSION_TTL_HOURS * 3600,
    secureCookie: env.NODE_ENV === 'production',
  },
  corsOrigins: env.CORS_ORIGINS,
  loginRateLimit: env.AUTH_LOGIN_RATE_LIMIT,
  docsEnabled: env.DOCS_ENABLED,
  trustProxy: env.TRUST_PROXY,
  checkDatabase: database.ping,
  logger: loggerOptions(env),
})

app.addHook('onClose', async () => {
  await database.close()
  await funcionariosDatabase.close()
})

let shuttingDown = false

async function shutdown(signal: NodeJS.Signals) {
  if (shuttingDown) return
  shuttingDown = true
  app.log.info({ signal }, 'Shutting down')
  try {
    await app.close()
    process.exit(0)
  } catch (error) {
    app.log.error({ err: error }, 'Error during shutdown')
    process.exit(1)
  }
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
process.on('unhandledRejection', (reason) => {
  app.log.error({ err: reason }, 'Unhandled promise rejection')
})

await app.listen({ host: env.HOST, port: env.PORT })

// Which database this process is using (.env.local points it at Docker)
app.log.info(`Database: ${env.DB_SERVER}:${env.DB_PORT}/${env.DB_NAME}`)
app.log.info(
  `Funcionarios database: ${env.FUNCIONARIOS_DB_SERVER ?? env.DB_SERVER}:${env.FUNCIONARIOS_DB_PORT ?? env.DB_PORT}/${env.FUNCIONARIOS_DB_NAME ?? env.DB_NAME}`,
)

if (env.AUTH_DEV_MODE) {
  app.log.warn(
    'AUTH_DEV_MODE=true: FAKE MyHD login (any employee number + AUTH_DEV_PASSWORD; nobody is registered in core.[User])',
  )
}

if (!activeDirectoryConfig()) {
  app.log.warn('LDAP_* not set: the domain (AD) login answers 503')
}

if (env.DOCS_ENABLED) {
  app.log.info(`API reference at http://localhost:${env.PORT}/docs`)
}
