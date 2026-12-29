import { existsSync } from 'node:fs'
import { z } from 'zod'

// Local development reads .env; in deployed environments the variables come
// from the host and an existing variable is never overridden by the file.
// .env.local is read FIRST, so what it sets wins over .env: it points the API
// at the Docker database (docker-compose.yml). Delete or rename it to go back
// to the company database.
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
if (existsSync('.env')) process.loadEnvFile('.env')

// "KEY=" in a .env file arrives as an empty string: treat it as not set
const optionalString = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().optional(),
)

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    HOST: z.string().min(1).default('0.0.0.0'),
    PORT: z.coerce.number().int().positive().default(3333),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    TRUST_PROXY: z.stringbool().default(false),
    // API reference at /docs. Not set = on outside production, off in it
    DOCS_ENABLED: z.stringbool().optional(),

    DB_SERVER: z.string().min(1),
    DB_PORT: z.coerce.number().int().positive().default(1433),
    DB_NAME: z.string().min(1),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string().min(1),
    DB_ENCRYPT: z.stringbool().default(true),
    DB_TRUST_SERVER_CERTIFICATE: z.stringbool().default(false),

    // Company employees table (name and job title of the inspector), read
    // through its own connection. Each one not set = the DB_* value
    FUNCIONARIOS_DB_SERVER: optionalString,
    FUNCIONARIOS_DB_PORT: z.coerce.number().int().positive().optional(),
    FUNCIONARIOS_DB_NAME: optionalString,
    FUNCIONARIOS_DB_USER: optionalString,
    FUNCIONARIOS_DB_PASSWORD: optionalString,

    // MyHD: company API that validates employee number + PIN/password
    MYHD_URL: z.url(),
    MYHD_APLICACION: z.string().min(1),
    // LOCAL DEVELOPMENT ONLY: replaces the MyHD API with a fake that answers
    // in the same format. Any employee number logs in with AUTH_DEV_PASSWORD,
    // and nobody is registered in core.[User] (test names would stay there).
    AUTH_DEV_MODE: z.stringbool().default(false),
    AUTH_DEV_PASSWORD: optionalString,

    // Active Directory (domain account login). Optional: while LDAP_URL,
    // LDAP_BASE_DN, LDAP_BIND_DN and LDAP_BIND_PASSWORD are not all set, the
    // domain login route answers 503 and the MyHD login keeps working.
    LDAP_URL: optionalString,
    LDAP_BASE_DN: optionalString,
    LDAP_BIND_DN: optionalString,
    LDAP_BIND_PASSWORD: optionalString,
    // none = LDAP_URL as is | starttls = ldap:// upgraded before each bind |
    // ldaps = requires ldaps://
    LDAP_TLS_MODE: z.enum(['none', 'starttls', 'ldaps']).default('none'),
    // false only for an internal/self-signed CA that this machine does not trust
    LDAP_TLS_REJECT_UNAUTHORIZED: z.stringbool().default(true),
    LDAP_USER_SEARCH_FILTER: z
      .string()
      .includes('{{username}}')
      .default('(&(objectClass=user)(sAMAccountName={{username}}))'),

    // Session: signed JWT in an HttpOnly cookie
    JWT_SECRET: z.string().min(32),
    SESSION_TTL_HOURS: z.coerce.number().positive().default(8),
    AUTH_COOKIE_NAME: z
      .string()
      .regex(/^[A-Za-z0-9_-]+$/)
      .default('checklist_session'),
    AUTH_LOGIN_RATE_LIMIT: z.coerce.number().int().positive().default(10),
    // For how long the roles of a logged-in person are remembered, so each
    // request does not query the portal (~250 ms). Revoking access or changing
    // roles applies after at most this long. 0 = read the portal every request.
    AUTH_ROLES_CACHE_SECONDS: z.coerce.number().int().min(0).default(60),
    // Exact frontend origins, comma separated ("*" is not allowed with cookies)
    CORS_ORIGINS: z
      .string()
      .min(1)
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      )
      .refine((origins) => !origins.includes('*'), '"*" is not allowed'),

    // app_id do CheckList em portal.App: quem é admin e quais plantas usa
    PORTAL_APP_ID: z.string().min(1).default('checklist'),
  })
  .superRefine((env, ctx) => {
    if (env.AUTH_DEV_MODE && env.NODE_ENV === 'production') {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_DEV_MODE'],
        message: 'must be false in production (fake login)',
      })
    }
    if (env.AUTH_DEV_MODE && (env.AUTH_DEV_PASSWORD?.length ?? 0) < 8) {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_DEV_PASSWORD'],
        message: 'required (min 8 characters) when AUTH_DEV_MODE=true',
      })
    }

    const url = env.LDAP_URL?.toLowerCase()
    if (!url) return
    if (env.LDAP_TLS_MODE === 'starttls' && !url.startsWith('ldap://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['LDAP_TLS_MODE'],
        message: 'starttls requires an ldap:// LDAP_URL',
      })
    }
    if (env.LDAP_TLS_MODE === 'ldaps' && !url.startsWith('ldaps://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['LDAP_TLS_MODE'],
        message: 'ldaps requires an ldaps:// LDAP_URL',
      })
    }
  })
  .transform((env) => ({
    ...env,
    DOCS_ENABLED: env.DOCS_ENABLED ?? env.NODE_ENV !== 'production',
  }))

export type Env = z.infer<typeof envSchema>

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  // Only variable names and messages are printed, never the values.
  console.error('Invalid environment variables:')
  console.error(z.prettifyError(parsed.error))
  process.exit(1)
}

export const env: Env = parsed.data
