import { existsSync } from 'node:fs'
import { z } from 'zod'

if (existsSync('.env')) process.loadEnvFile('.env')

// "CHAVE=" no .env chega como texto vazio: trata como não informada
const optionalString = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().optional(),
)

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(3333),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  TRUST_PROXY: z.stringbool().default(false),
  DOCS_ENABLED: z.stringbool().default(false),
  // Origens do front, separadas por vírgula
  CORS_ORIGINS: z
    .string()
    .min(1)
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),

  DB_SERVER: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(1433),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_ENCRYPT: z.stringbool().default(true),
  DB_TRUST_SERVER_CERTIFICATE: z.stringbool().default(false),

  // Sessão: JWT assinado dentro de um cookie HttpOnly
  JWT_SECRET: z.string().min(32),
  SESSION_TTL_HOURS: z.coerce.number().positive().default(8),
  AUTH_COOKIE_NAME: z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/)
    .default('ccd_session'),
  // Só o seed usa: senha dos usuários de exemplo (mínimo 8 caracteres)
  AUTH_DEV_PASSWORD: optionalString.pipe(z.string().min(8).optional()),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  // Mostra só o nome da variável e o motivo, nunca o valor
  console.error('Variáveis de ambiente inválidas:')
  console.error(z.prettifyError(parsed.error))
  process.exit(1)
}

export const env = parsed.data
export type Env = typeof env
