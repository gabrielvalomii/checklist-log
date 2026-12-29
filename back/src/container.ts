import type { Database } from './db/index.js'
import { Authenticate } from './modules/auth/use-cases/authenticate.js'
import { GetAuthenticatedUser } from './modules/auth/use-cases/get-authenticated-user.js'
import { CreateChecklist } from './modules/checklists/use-cases/create-checklist.js'
import { GetChecklist } from './modules/checklists/use-cases/get-checklist.js'
import { GetChecklists } from './modules/checklists/use-cases/get-checklists.js'
import { UpdateChecklist } from './modules/checklists/use-cases/update-checklist.js'
import { CreateExecucao } from './modules/execucoes/use-cases/create-execucao.js'
import { GetExecucao } from './modules/execucoes/use-cases/get-execucao.js'
import { GetExecucoes } from './modules/execucoes/use-cases/get-execucoes.js'
import { GetMinhasExecucoes } from './modules/execucoes/use-cases/get-minhas-execucoes.js'
import { GetFuncionarioLogado } from './modules/funcionarios/use-cases/get-funcionario-logado.js'
import { GetPlants } from './modules/plants/use-cases/get-plants.js'
import { GetSectors } from './modules/sectors/use-cases/get-sectors.js'
import {
  ActiveDirectoryAuthProvider,
  type ActiveDirectoryConfig,
} from './providers/auth/active-directory-auth-provider.js'
import type { AuthProvider } from './providers/auth/auth-provider.js'
import { createFakeMyhdFetch } from './providers/auth/dev/fake-myhd.js'
import {
  MyhdAuthProvider,
  type MyhdConfig,
} from './providers/auth/myhd-auth-provider.js'
import { NotConfiguredAuthProvider } from './providers/auth/not-configured-auth-provider.js'
import type { AccessRepository } from './repositories/access-repository.js'
import { CachedAccessRepository } from './repositories/cached-access-repository.js'
import type { ChecklistsRepository } from './repositories/checklists-repository.js'
import type { ExecucoesRepository } from './repositories/execucoes-repository.js'
import type { FuncionariosRepository } from './repositories/funcionarios-repository.js'
import { MssqlAccessRepository } from './repositories/mssql/mssql-access-repository.js'
import { MssqlChecklistsRepository } from './repositories/mssql/mssql-checklists-repository.js'
import { MssqlExecucoesRepository } from './repositories/mssql/mssql-execucoes-repository.js'
import { MssqlFuncionariosRepository } from './repositories/mssql/mssql-funcionarios-repository.js'
import { MssqlPerguntasRepository } from './repositories/mssql/mssql-perguntas-repository.js'
import { MssqlPlantsRepository } from './repositories/mssql/mssql-plants-repository.js'
import { MssqlRespostasRepository } from './repositories/mssql/mssql-respostas-repository.js'
import { MssqlSectorsRepository } from './repositories/mssql/mssql-sectors-repository.js'
import { MssqlTitulosRepository } from './repositories/mssql/mssql-titulos-repository.js'
import { MssqlUsersRepository } from './repositories/mssql/mssql-users-repository.js'
import type { PerguntasRepository } from './repositories/perguntas-repository.js'
import type { PlantsRepository } from './repositories/plants-repository.js'
import type { RespostasRepository } from './repositories/respostas-repository.js'
import type { SectorsRepository } from './repositories/sectors-repository.js'
import type { TitulosRepository } from './repositories/titulos-repository.js'
import type { UsersRepository } from './repositories/users-repository.js'

export interface ContainerConfig {
  // app_id do CheckList em portal.App (PORTAL_APP_ID): who is ADMIN and
  // which core plants the CheckList uses
  portalAppId: string
  // How long the roles of a logged-in person are cached (ms); 0 = no cache
  rolesCacheTtlMs: number
  myhd: MyhdConfig
  // AUTH_DEV_MODE: the MyHD login answers with a fake that accepts any
  // employee number with this password (and registers no one in core.[User])
  devMyhdPassword?: string
  // Missing = the domain login answers 503 (LDAP not configured here)
  activeDirectory?: ActiveDirectoryConfig
}

// Single composition point: picks repository and provider implementations
// and wires them into use cases. Use cases never import the database.
// funcionariosDb: the connection to the company employees table
export function createContainer(
  db: Database,
  funcionariosDb: Database,
  config: ContainerConfig,
) {
  const accessRepository = new MssqlAccessRepository(db, config.portalAppId)

  return createUseCases({
    myhdAuthProvider: config.devMyhdPassword
      ? new MyhdAuthProvider(
          config.myhd,
          createFakeMyhdFetch(config.devMyhdPassword),
        )
      : new MyhdAuthProvider(config.myhd),
    // Made-up dev names must never reach the company-wide register
    registerMyhdUsers: !config.devMyhdPassword,
    activeDirectoryAuthProvider: config.activeDirectory
      ? new ActiveDirectoryAuthProvider(config.activeDirectory)
      : new NotConfiguredAuthProvider(),
    usersRepository: new MssqlUsersRepository(db),
    accessRepository,
    // Only the per-request session check is cached. Login reads the portal
    // directly, so it always sees the current access.
    sessionAccessRepository: new CachedAccessRepository(
      accessRepository,
      config.rolesCacheTtlMs,
    ),
    plantsRepository: new MssqlPlantsRepository(db, config.portalAppId),
    checklistsRepository: new MssqlChecklistsRepository(db),
    sectorsRepository: new MssqlSectorsRepository(db),
    titulosRepository: new MssqlTitulosRepository(db),
    perguntasRepository: new MssqlPerguntasRepository(db),
    execucoesRepository: new MssqlExecucoesRepository(db),
    respostasRepository: new MssqlRespostasRepository(db),
    funcionariosRepository: new MssqlFuncionariosRepository(funcionariosDb),
  })
}

interface Dependencies {
  myhdAuthProvider: AuthProvider
  // false with the fake MyHD of AUTH_DEV_MODE; defaults to true
  registerMyhdUsers?: boolean
  activeDirectoryAuthProvider: AuthProvider
  usersRepository: UsersRepository
  accessRepository: AccessRepository
  // Used by requireAuth on every request; defaults to accessRepository
  sessionAccessRepository?: AccessRepository
  plantsRepository: PlantsRepository
  checklistsRepository: ChecklistsRepository
  sectorsRepository: SectorsRepository
  titulosRepository: TitulosRepository
  perguntasRepository: PerguntasRepository
  execucoesRepository: ExecucoesRepository
  respostasRepository: RespostasRepository
  funcionariosRepository: FuncionariosRepository
}

// Separate from createContainer so tests can build the same container with
// in-memory repositories.
export function createUseCases({
  myhdAuthProvider,
  registerMyhdUsers = true,
  activeDirectoryAuthProvider,
  usersRepository,
  accessRepository,
  sessionAccessRepository = accessRepository,
  plantsRepository,
  checklistsRepository,
  sectorsRepository,
  titulosRepository,
  perguntasRepository,
  execucoesRepository,
  respostasRepository,
  funcionariosRepository,
}: Dependencies) {
  return {
    // Login reads the portal directly (no cache): it always sees the
    // current roles
    authenticateWithMyhd: new Authenticate(
      myhdAuthProvider,
      usersRepository,
      accessRepository,
      { registerNewUsers: registerMyhdUsers },
    ),
    authenticateWithActiveDirectory: new Authenticate(
      activeDirectoryAuthProvider,
      usersRepository,
      accessRepository,
    ),
    getAuthenticatedUser: new GetAuthenticatedUser(sessionAccessRepository),
    getPlants: new GetPlants(plantsRepository),
    getSectors: new GetSectors(sectorsRepository),
    getChecklists: new GetChecklists(checklistsRepository),
    getChecklist: new GetChecklist(
      checklistsRepository,
      titulosRepository,
      perguntasRepository,
    ),
    createChecklist: new CreateChecklist(
      checklistsRepository,
      sectorsRepository,
    ),
    updateChecklist: new UpdateChecklist(
      checklistsRepository,
      sectorsRepository,
      titulosRepository,
      execucoesRepository,
    ),
    getExecucoes: new GetExecucoes(checklistsRepository, execucoesRepository),
    getExecucao: new GetExecucao(execucoesRepository, respostasRepository),
    getMinhasExecucoes: new GetMinhasExecucoes(execucoesRepository),
    createExecucao: new CreateExecucao(
      checklistsRepository,
      titulosRepository,
      perguntasRepository,
      execucoesRepository,
      funcionariosRepository,
    ),
    getFuncionarioLogado: new GetFuncionarioLogado(funcionariosRepository),
  }
}

export type Container = ReturnType<typeof createUseCases>
