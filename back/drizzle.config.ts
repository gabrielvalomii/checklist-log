import { defineConfig } from 'drizzle-kit'
import { env } from './src/shared/env.js'

// Só para GERAR o SQL (npm run db:generate). As tabelas do CheckList são criadas à
// mão no banco da empresa: nunca use drizzle-kit push/migrate contra ele.
export default defineConfig({
  dialect: 'mssql',
  schema: './src/db/schema/index.ts',
  out: './src/db/migrations',
  dbCredentials: {
    server: env.DB_SERVER,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    options: {
      encrypt: env.DB_ENCRYPT,
      trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
    },
  },
  verbose: true,
})
