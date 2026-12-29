import { buildApp } from '../app.js'
import { createUseCases } from '../container.js'
import { FakeAuthProvider } from '../providers/auth/in-memory/fake-auth-provider.js'
import { InMemoryAccessRepository } from '../repositories/in-memory/in-memory-access-repository.js'
import { InMemoryChecklistsRepository } from '../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryExecucoesRepository } from '../repositories/in-memory/in-memory-execucoes-repository.js'
import { InMemoryFuncionariosRepository } from '../repositories/in-memory/in-memory-funcionarios-repository.js'
import { InMemoryPerguntasRepository } from '../repositories/in-memory/in-memory-perguntas-repository.js'
import { InMemoryPlantsRepository } from '../repositories/in-memory/in-memory-plants-repository.js'
import { InMemoryRespostasRepository } from '../repositories/in-memory/in-memory-respostas-repository.js'
import { InMemorySectorsRepository } from '../repositories/in-memory/in-memory-sectors-repository.js'
import { InMemoryTitulosRepository } from '../repositories/in-memory/in-memory-titulos-repository.js'
import { InMemoryUsersRepository } from '../repositories/in-memory/in-memory-users-repository.js'

// Helper for HTTP-level tests: the real app (routes, hooks, JWT, cookies) over
// in-memory repositories and a fake MyHD. People: 1001 (ADMIN in the portal)
// and 1002 (no portal role, so USER); both log in with the password "secret".
// Plants: 1 = Campo Largo and 2 = Osasco, both linked to the CheckList.

export const FRONTEND = 'http://localhost:3000'
export const ADMIN = '1001'
export const USER = '1002'
export const PASSWORD = 'secret'
export const COOKIE = 'checklist_session'

export async function createTestApp({ docsEnabled = false } = {}) {
  const myhd = new FakeAuthProvider()
  myhd.accounts.push(
    {
      login: ADMIN,
      password: PASSWORD,
      employeeNumber: ADMIN,
      name: 'Ana Admin',
      email: 'ana@example.com',
    },
    {
      login: USER,
      password: PASSWORD,
      employeeNumber: USER,
      name: 'Bruno User',
      email: null,
    },
  )
  const activeDirectory = new FakeAuthProvider()
  activeDirectory.accounts.push({
    login: 'bruno',
    password: PASSWORD,
    employeeNumber: USER,
    name: 'Bruno User',
    email: null,
  })

  const accessRepository = new InMemoryAccessRepository()
  accessRepository.items.push({
    employeeNumber: ADMIN,
    role: 'ADMIN',
    active: true,
  })
  const usersRepository = new InMemoryUsersRepository()
  const plantsRepository = new InMemoryPlantsRepository()
  plantsRepository.create({ name: 'Campo Largo', slug: 'campo-largo' })
  plantsRepository.create({ name: 'Osasco', slug: 'osasco' })
  const sectorsRepository = new InMemorySectorsRepository()
  const titulosRepository = new InMemoryTitulosRepository()
  const perguntasRepository = new InMemoryPerguntasRepository()
  // The checklist create saves its titles and questions here too
  const checklistsRepository = new InMemoryChecklistsRepository(
    titulosRepository,
    perguntasRepository,
  )
  // The answers read the titles and questions; executions save answers here
  const respostasRepository = new InMemoryRespostasRepository(
    titulosRepository,
    perguntasRepository,
  )
  const execucoesRepository = new InMemoryExecucoesRepository(
    respostasRepository,
  )
  // Company employees table: 1001 is there, 1002 is not (gets the login name)
  const funcionariosRepository = new InMemoryFuncionariosRepository()
  funcionariosRepository.items.push({
    employeeNumber: ADMIN,
    nome: 'Ana Paula Ribeiro',
    cargo: 'Engenheira de Segurança',
  })

  const app = await buildApp({
    container: createUseCases({
      myhdAuthProvider: myhd,
      activeDirectoryAuthProvider: activeDirectory,
      usersRepository,
      accessRepository,
      plantsRepository,
      checklistsRepository,
      sectorsRepository,
      titulosRepository,
      perguntasRepository,
      execucoesRepository,
      respostasRepository,
      funcionariosRepository,
    }),
    session: {
      jwtSecret: 'a'.repeat(32),
      cookieName: COOKIE,
      ttlSeconds: 3600,
      secureCookie: false,
    },
    corsOrigins: [FRONTEND],
    loginRateLimit: 100,
    docsEnabled,
    trustProxy: false,
    checkDatabase: async () => {},
    logger: false,
  })
  await app.ready()

  // Logs in with MyHD and returns the cookies to pass to app.inject
  async function login(employeeNumber: string) {
    const response = await app.inject({
      method: 'POST',
      url: '/auth/login/myhd',
      headers: { origin: FRONTEND },
      payload: { employeeNumber, password: PASSWORD },
    })
    const cookie = response.cookies.find((c) => c.name === COOKIE)
    if (!cookie) throw new Error(`Login of ${employeeNumber} gave no cookie`)
    return { [COOKIE]: cookie.value }
  }

  return {
    app,
    login,
    accessRepository,
    usersRepository,
    plantsRepository,
    checklistsRepository,
    sectorsRepository,
    titulosRepository,
    perguntasRepository,
    execucoesRepository,
    respostasRepository,
    funcionariosRepository,
  }
}
