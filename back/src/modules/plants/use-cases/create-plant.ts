import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { PlantAlreadyExistsError } from '../../../_errors/plant-errors/plant-already-exists-error.js'
import type {
  CreatePlantData,
  PlantsRepository,
} from '../../../repositories/plants-repository.js'
import { isAdmin } from '../../auth/is-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

export class CreatePlant {
  constructor(private readonly plantsRepository: PlantsRepository) {}

  async execute(user: SessionUser, data: CreatePlantData) {
    if (!isAdmin(user)) throw new AdminOnlyError()

    const plantExists = await this.plantsRepository.findByNome(data.nome)

    if (plantExists) throw new PlantAlreadyExistsError()

    const plant = await this.plantsRepository.create(data)

    return { plant }
  }
}
