import { drizzle, type NodeMsSqlDatabase } from 'drizzle-orm/node-mssql'
import mssql from 'mssql'
import { relations } from './relations.js'

export type Database = NodeMsSqlDatabase<typeof relations>

export interface DatabaseConfig {
  server: string
  port: number
  database: string
  user: string
  password: string
  encrypt: boolean
  trustServerCertificate: boolean
}

export interface DatabaseConnection {
  db: Database
  // SELECT 1: used by GET /health/ready
  ping: () => Promise<void>
  close: () => Promise<void>
}

const POOL_MIN = 2

// Creates the single shared pool for the process. Only repositories and the
// composition root (container.ts / server.ts) may import this module.
export async function connectDatabase(
  config: DatabaseConfig,
): Promise<DatabaseConnection> {
  const pool = new mssql.ConnectionPool({
    server: config.server,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    options: {
      encrypt: config.encrypt,
      trustServerCertificate: config.trustServerCertificate,
    },
    // min 2: o banco é remoto e abrir uma conexão (TLS + login) custa ~1 s.
    // Com min 0, depois de 30 s parado o pool fechava tudo e o próximo
    // acesso pagava esse segundo; o idleTimeout só fecha o que passa do min
    pool: { max: 10, min: POOL_MIN, idleTimeoutMillis: 30_000 },
  })

  await pool.connect()

  // pool.connect() não deixa as conexões prontas: a 1ª consulta depois dele
  // ainda pagava ~800 ms para abrir uma (medido com `npm run db:latency`).
  // Consultas simultâneas obrigam o pool a abrir as POOL_MIN agora, na subida,
  // e não na primeira requisição de uma pessoa.
  await Promise.all(
    Array.from({ length: POOL_MIN }, () => pool.request().query('SELECT 1')),
  )

  return {
    db: drizzle({ client: pool, relations }),
    ping: async () => {
      await pool.request().query('SELECT 1')
    },
    close: () => pool.close(),
  }
}
