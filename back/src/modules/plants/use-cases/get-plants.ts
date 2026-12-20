import type { PlantsRepository } from '../../../repositories/plants-repository.js'

export class GetPlants {
  constructor(private readonly plantsRepository: PlantsRepository) {}

  async execute() {
    const plants = await this.plantsRepository.findMany()

    return { plants }
  }
}
