import type { PlantsRepository } from '../../../repositories/plants-repository.js'

// Plants the CheckList uses (core.Plant linked to the app in portal.AppPlant), only
// active ones, ordered by name. Anyone with access to the CheckList may list them
// (requireAuth already checked).
export class GetPlants {
  constructor(private readonly plantsRepository: PlantsRepository) {}

  async execute() {
    // verificar se o cara que ta criando pode criar

    // verificar se a planta ja existe

    const plants = await this.plantsRepository.findManyOfApp()

    return { plants }
  }
}
