// Diagnóstico de conexão: SOMENTE LEITURA (SELECT). Rode com `npm run db:check`.
// Confere banco, login, as tabelas do schema [checklist] e o que o CheckList usa do
// [core] (plantas e work centers ligados ao app no [portal]).
import mssql from 'mssql'
import { env } from '../shared/env.js'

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

// Cada consulta: título e SQL (o app_id entra como parâmetro @app)
const checks: Array<[string, string]> = [
  [
    'Plantas do CheckList (core.Plant + portal.AppPlant)',
    `SELECT p.Id, p.Code, p.Name, p.Slug, p.Active, ap.Active AS LinkActive
       FROM core.Plant p
       JOIN portal.AppPlant ap ON ap.PlantId = p.Id AND ap.AppId = @app
      ORDER BY p.Name`,
  ],
  [
    'Work centers do CheckList (core.WorkCenter + portal.AppWorkCenter)',
    `SELECT w.Id, w.PlantId, w.Name, w.Slug, w.Active, aw.Active AS LinkActive
       FROM core.WorkCenter w
       JOIN portal.AppWorkCenter aw ON aw.WorkCenterId = w.Id AND aw.AppId = @app
      ORDER BY w.PlantId, w.Name`,
  ],
]

try {
  await pool.connect()

  const { recordset: info } = await pool
    .request()
    .query<{ db: string; login: string }>(
      'SELECT DB_NAME() AS db, SUSER_NAME() AS login',
    )
  console.log(
    `Conectado em ${env.DB_SERVER}:${env.DB_PORT} | banco ${info[0]?.db} | login ${info[0]?.login} | app ${env.PORTAL_APP_ID}`,
  )

  const { recordset: existing } = await pool.request().query<{ name: string }>(
    `SELECT s.name + '.' + t.name AS name
       FROM sys.tables t
       JOIN sys.schemas s ON s.schema_id = t.schema_id
      WHERE s.name = 'checklist'
      ORDER BY t.name`,
  )
  console.log(
    `Tabelas do schema checklist: ${existing.map((t) => t.name).join(', ') || '(nenhuma)'}`,
  )

  for (const [title, sql] of checks) {
    try {
      const result = await pool
        .request()
        .input('app', mssql.NVarChar(50), env.PORTAL_APP_ID)
        .query(sql)
      console.log(`\n${title}: ${result.recordset.length} linha(s)`)
      console.table(result.recordset)
    } catch (error) {
      process.exitCode = 1
      console.error(
        `\n${title}: falhou: ${error instanceof Error ? error.message : error}`,
      )
    }
  }
} catch (error) {
  process.exitCode = 1
  console.error(
    'Falha ao conectar:',
    error instanceof Error ? error.message : error,
  )
} finally {
  await pool.close()
}
