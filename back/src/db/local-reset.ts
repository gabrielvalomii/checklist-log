import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// SÓ BANCO LOCAL (npm run db:local:reset). APAGA e recria o banco CheckList
// dentro do container Docker "checklist-db":
//   1. db-local/01-core-portal.sql  cópia mínima de [core] e [portal]
//   2. src/db/schema/index.ts       tabelas [checklist], geradas na hora pelo
//                                   drizzle-kit (sempre iguais ao código)
//   3. db-local/03-seed.sql         dados de teste (1001 ADMIN, 1002 USER)
// Fala só com o container, pelo `docker exec`: nunca com o banco da empresa.

const CONTAINER = 'checklist-mssql'

// Em casa o Docker roda dentro do WSL: no Windows, "docker" vira "wsl -e docker" (sem passar pelo bash)
const [DOCKER, ...DOCKER_PREFIX] =
  process.platform === 'win32' ? ['wsl', '-e', 'docker'] : ['docker']
const DATABASE = 'CheckList'
const FUNCIONARIOS_DATABASE = 'Funcionarios'

// Stops with a clear message when the container is missing, stopped or still
// starting (the healthcheck in docker-compose.yml runs a SELECT 1)
function assertContainerHealthy() {
  let status = ''
  try {
    status = execFileSync(
      DOCKER,
      [...DOCKER_PREFIX, 'inspect', '--format', '{{.State.Health.Status}}', CONTAINER],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
  } catch {
    status = 'missing'
  }
  if (status !== 'healthy') {
    console.error(
      `Container ${CONTAINER} não está pronto (${status}). Abra o Docker Desktop, rode "npm run db:local:up" e espere uns 30 s.`,
    )
    process.exit(1)
  }
}

function checklistTablesSql(): string {
  const out = mkdtempSync(join(tmpdir(), 'checklist-sql-'))
  try {
    runDrizzleKit(out)
    const folder = readdirSync(out, { withFileTypes: true }).find((entry) =>
      entry.isDirectory(),
    )
    if (!folder) throw new Error('drizzle-kit did not generate a migration')
    const sql = readFileSync(join(out, folder.name, 'migration.sql'), 'utf8')
    // GO separa os lotes: o SQL Server exige o CREATE SCHEMA sozinho num lote
    return `${sql.replaceAll('--> statement-breakpoint', '\nGO\n')}\nGO\n`
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
}

// An error in src/db/schema/index.ts shows up here: print what drizzle-kit said
function runDrizzleKit(out: string) {
  try {
    execFileSync(
      process.execPath,
      [
        'node_modules/drizzle-kit/bin.cjs',
        'generate',
        '--dialect',
        'mssql',
        '--schema',
        './src/db/schema/index.ts',
        '--out',
        out,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    )
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: Buffer; stderr?: Buffer }
    console.error('drizzle-kit falhou ao ler src/db/schema/index.ts:')
    console.error(`${stdout ?? ''}${stderr ?? ''}`)
    process.exit(1)
  }
}

assertContainerHealthy()

const script = [
  'USE master;',
  `IF DB_ID('${DATABASE}') IS NOT NULL BEGIN`,
  `  ALTER DATABASE [${DATABASE}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;`,
  `  DROP DATABASE [${DATABASE}];`,
  'END',
  `CREATE DATABASE [${DATABASE}];`,
  'GO',
  `USE [${DATABASE}];`,
  'GO',
  readFileSync('db-local/01-core-portal.sql', 'utf8'),
  checklistTablesSql(),
  readFileSync('db-local/03-seed.sql', 'utf8'),
  // Banco separado que simula a tabela de funcionários da empresa
  `IF DB_ID('${FUNCIONARIOS_DATABASE}') IS NOT NULL BEGIN`,
  `  ALTER DATABASE [${FUNCIONARIOS_DATABASE}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;`,
  `  DROP DATABASE [${FUNCIONARIOS_DATABASE}];`,
  'END',
  `CREATE DATABASE [${FUNCIONARIOS_DATABASE}];`,
  'GO',
  `USE [${FUNCIONARIOS_DATABASE}];`,
  'GO',
  readFileSync('db-local/04-funcionarios.sql', 'utf8'),
].join('\n')

execFileSync(
  DOCKER,
  [
    ...DOCKER_PREFIX,
    'exec',
    '-i',
    CONTAINER,
    'sh',
    '-c',
    '/opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -b -I',
  ],
  { input: script, stdio: ['pipe', 'inherit', 'inherit'] },
)

console.log(
  `Bancos locais ${DATABASE} e ${FUNCIONARIOS_DATABASE} recriados no container ${CONTAINER}.`,
)
