import type { Plant, PlantsRepository } from '../plants-repository.js'

// Fake repository for unit tests: core.Plant + portal.AppPlant in arrays.
export class InMemoryPlantsRepository implements PlantsRepository {
  public items: Plant[] = []
  // Plant ids linked to the CheckList and active (portal.AppPlant)
  public linkedPlantIds = new Set<number>()

  // Test helper (the CheckList never creates plants): same defaults as the
  // database, linked to the app unless linked: false
  create(
    data: Pick<Plant, 'name' | 'slug'> & Partial<Plant>,
    { linked = true } = {},
  ) {
    const plant: Plant = {
      id: this.items.length + 1,
      countryId: 1,
      code: data.slug.toUpperCase(),
      active: true,
      createdAt: new Date(),
      ...data,
    }
    this.items.push(plant)
    if (linked) this.linkedPlantIds.add(plant.id)
    return plant
  }

  async findManyOfApp() {
    return this.items
      .filter((p) => p.active && this.linkedPlantIds.has(p.id))
      .sort((a, b) => a.name.localeCompare(b.name))
  }
}
