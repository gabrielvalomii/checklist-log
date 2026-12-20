import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { PlantNotFoundError } from '../../../_errors/plant-errors/plant-not-found-error.js'
import { SetorAlreadyExistsError } from '../../../_errors/setor-errors/setor-already-exists-error.js'
import type { PlantsRepository } from '../../../repositories/plants-repository.js'
import type {
  CreateSetorData,
  SetoresRepository,
} from '../../../repositories/setores-repository.js'
import { isAdmin } from '../../auth/is-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

export class CreateSetor {
  constructor(
    private readonly setoresRepository: SetoresRepository,
    private readonly plantsRepository: PlantsRepository,
  ) {}

  async execute(user: SessionUser, data: CreateSetorData) {
    if (!isAdmin(user)) throw new AdminOnlyError()

    const plant = await this.plantsRepository.findById(data.plantId)
    if (!plant) throw new PlantNotFoundError()

    const setorExists = await this.setoresRepository.findByNome(
      data.plantId,
      data.nome,
    )
    if (setorExists) throw new SetorAlreadyExistsError()

    const setor = await this.setoresRepository.create(data)

    return { setor }
  }
}
