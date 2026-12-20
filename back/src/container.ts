import type { Database } from './db/index.js'
import { Authenticate } from './modules/auth/use-cases/authenticate.js'
import { GetAuthenticatedUser } from './modules/auth/use-cases/get-authenticated-user.js'
import { CreateChecklist } from './modules/checklists/use-cases/create-checklist.js'
import { GetChecklists } from './modules/checklists/use-cases/get-checklists.js'
import { CreatePergunta } from './modules/perguntas/use-cases/criate-perguntas.js'
import { GetPerguntas } from './modules/perguntas/use-cases/get-perguntas.js'
import { CreatePlant } from './modules/plants/use-cases/create-plant.js'
import { GetPlants } from './modules/plants/use-cases/get-plants.js'
import { CreateSetor } from './modules/setores/use-cases/create-setor.js'
import { GetSetores } from './modules/setores/use-cases/get-setores.js'
import { CreateUsuario } from './modules/usuarios/use-cases/create-usuario.js'
import { GetUsuarios } from './modules/usuarios/use-cases/get-usuarios.js'
import { AtivarVersao } from './modules/versoes/use-cases/ativar-versao.js'
import { CreateVersao } from './modules/versoes/use-cases/create-versao.js'
import { GetVersoes } from './modules/versoes/use-cases/get-versoes.js'
import { MssqlChecklistsRepository } from './repositories/mssql/mssql-checklists-repository.js'
import { MssqlperguntasRepository } from './repositories/mssql/mssql-perguntas-repository.js'
import { MssqlPlantsRepository } from './repositories/mssql/mssql-plants-repository.js'
import { MssqlSetoresRepository } from './repositories/mssql/mssql-setores-repository.js'
import { MssqlUsuariosRepository } from './repositories/mssql/mssql-usuarios-repository.js'
import { MssqlVersoesRepository } from './repositories/mssql/mssql-versoes-repository.js'

// Único lugar que escolhe a implementação dos repositórios e monta os use cases
export function createContainer(db: Database) {
  const plantsRepository = new MssqlPlantsRepository(db)
  const setoresRepository = new MssqlSetoresRepository(db)
  const usuariosRepository = new MssqlUsuariosRepository(db)
  // O de versões vem antes: o de checklists recebe ele no construtor
  const versoesRepository = new MssqlVersoesRepository(db)
  const checklistsRepository = new MssqlChecklistsRepository(
    db,
    versoesRepository,
  )
  const perguntasRepository = new MssqlperguntasRepository(db)

  return {
    authenticate: new Authenticate(usuariosRepository),
    getAuthenticatedUser: new GetAuthenticatedUser(usuariosRepository),

    getPlants: new GetPlants(plantsRepository),
    createPlant: new CreatePlant(plantsRepository),

    getSetores: new GetSetores(setoresRepository),
    createSetor: new CreateSetor(setoresRepository, plantsRepository),

    getUsuarios: new GetUsuarios(usuariosRepository),
    createUsuario: new CreateUsuario(usuariosRepository, setoresRepository),

    getChecklists: new GetChecklists(checklistsRepository),
    createChecklist: new CreateChecklist(
      checklistsRepository,
      setoresRepository,
    ),

    getVersoes: new GetVersoes(versoesRepository, checklistsRepository),
    createVersao: new CreateVersao(versoesRepository, checklistsRepository),
    ativarVersao: new AtivarVersao(versoesRepository),

    getPerguntas: new GetPerguntas(perguntasRepository),
    createPergunta: new CreatePergunta(perguntasRepository, versoesRepository),
  }
}

export type Container = ReturnType<typeof createContainer>
