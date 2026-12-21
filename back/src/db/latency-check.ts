// Diagnóstico de latência: SOMENTE LEITURA (SELECT). Rode com `npm run db:latency`.
// Separa quanto do tempo é rede (ida e volta ao banco) e quanto é a consulta.
import net from 'node:net'
import { performance } from 'node:perf_hooks'
import mssql from 'mssql'
import { env } from '../shared/env.js'

const RUNS = 20

function stats(label: string, samples: number[]) {
  const sorted = [...samples].sort((a, b) => a - b)
  const avg = samples.reduce((sum, v) => sum + v, 0) / samples.length
  const p = (q: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]
  console.log(
    `${label.padEnd(46)} min ${sorted[0]?.toFixed(0).padStart(4)} | med ${p(0.5)?.toFixed(0).padStart(4)} | média ${avg.toFixed(0).padStart(4)} | máx ${sorted.at(-1)?.toFixed(0).padStart(4)} ms`,
  )
}

async function time<T>(fn: () => Promise<T>) {
  const t0 = performance.now()
  await fn()
  return performance.now() - t0
}

async function repeat(n: number, fn: () => Promise<unknown>) {
  const out: number[] = []
  for (let i = 0; i < n; i++) out.push(await time(fn))
  return out
}

// 1) TCP puro até o servidor: é a ida e volta de rede, sem TLS nem login
function tcpConnect() {
  return new Promise<number>((resolve, reject) => {
    const t0 = performance.now()
    const socket = net.connect(env.DB_PORT, env.DB_SERVER)
    socket.once('connect', () => {
      const ms = performance.now() - t0
      socket.destroy()
      resolve(ms)
    })
    socket.once('error', reject)
  })
}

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
  pool: { max: 10, min: 2 },
})

const authSql = `
  SELECT r.role_name
    FROM portal.AppUserRole r
    JOIN portal.App a ON a.app_id = r.app_id
   WHERE r.app_id = @app AND r.identity_key = 'x' AND r.is_active = 1 AND a.is_active = 1`

const plantsSql = `
  SELECT p.Id, p.CountryId, p.Code, p.Name, p.Slug, p.Active, p.CreatedAt
    FROM core.Plant p
    JOIN portal.AppPlant ap ON ap.PlantId = p.Id
   WHERE ap.AppId = @app AND ap.Active = 1 AND p.Active = 1
   ORDER BY p.Name`

const q = (sql: string) => () =>
  pool.request().input('app', mssql.NVarChar(50), env.PORTAL_APP_ID).query(sql)

try {
  console.log(
    `Servidor: ${env.DB_SERVER}:${env.DB_PORT} (${RUNS} execuções cada)\n`,
  )

  stats('TCP connect (só rede, sem TLS/login)', await repeat(RUNS, tcpConnect))

  const connectMs = await time(() => pool.connect())
  console.log(
    `Abrir o pool (TLS + login, 1ª vez): ${connectMs.toFixed(0)} ms\n`,
  )

  // Consultas "a frio": as primeiras depois de abrir o pool, sem aquecimento
  console.log('A frio (1ª vez de cada):')
  console.log(
    `  SELECT 1:            ${(await time(q('SELECT 1'))).toFixed(0)} ms`,
  )
  console.log(
    `  consulta de papéis:  ${(await time(q(authSql))).toFixed(0)} ms`,
  )
  console.log(
    `  consulta de plantas: ${(await time(q(plantsSql))).toFixed(0)} ms`,
  )
  console.log(
    `  plantas de novo:     ${(await time(q(plantsSql))).toFixed(0)} ms\n`,
  )

  stats(
    'SELECT 1 (ida e volta mínima, pool quente)',
    await repeat(RUNS, q('SELECT 1')),
  )
  stats('Consulta de papéis (requireAuth)', await repeat(RUNS, q(authSql)))
  stats('Consulta de plantas', await repeat(RUNS, q(plantsSql)))

  // O que a rota faz hoje: auth e depois plantas, uma após a outra
  stats(
    'Auth + plantas em sequência (= GET /plants)',
    await repeat(RUNS, async () => {
      await q(authSql)()
      await q(plantsSql)()
    }),
  )
  // Se as duas fossem juntas, em conexões diferentes
  stats(
    'Auth + plantas em paralelo (comparação)',
    await repeat(RUNS, () => Promise.all([q(authSql)(), q(plantsSql)()])),
  )
  // Duas consultas no MESMO round trip (um batch só)
  stats(
    'Auth + plantas em 1 batch (1 ida e volta)',
    await repeat(RUNS, () =>
      pool
        .request()
        .input('app', mssql.NVarChar(50), env.PORTAL_APP_ID)
        .query(`${authSql};\n${plantsSql}`),
    ),
  )
} catch (error) {
  process.exitCode = 1
  console.error('Falhou:', error instanceof Error ? error.message : error)
} finally {
  await pool.close()
}
