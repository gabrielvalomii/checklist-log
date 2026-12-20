import { drizzle, type NodeMsSqlDatabase } from 'drizzle-orm/node-mssql'
import mssql from 'mssql'
import type { Env } from '../shared/env.js'

export type Database = NodeMsSqlDatabase

// Cria o único pool do processo. Só o server.ts (e o seed) chama esta função;
// os repositórios recebem o `db` pronto.
export async function connectDatabase(env: Env) {
  const pool = new mssql.ConnectionPool({
    server: env.DB_SERVER,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    options: {
      encrypt: env.DB_ENCRYPT,
      trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
    },
  })

  await pool.connect()

  const db: Database = drizzle({ client: pool })

  return { db, close: () => pool.close() }
}
