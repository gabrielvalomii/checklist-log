import type {
  CreatePlantData,
  Plant,
  PlantsRepository,
} from '../plants-repository.js'

// Repositório falso para os testes dos use cases
export class InMemoryPlantsRepository implements PlantsRepository {
  public items: Plant[] = []

  async findMany() {
    return this.items.toSorted((a, b) => a.nome.localeCompare(b.nome))
  }

  async findById(id: number) {
    return this.items.find((item) => item.id === id) ?? null
  }

  async findByNome(nome: string) {
    // Ignora maiúsculas, como o SQL Server
    const plant = this.items.find(
      (item) => item.nome.toLowerCase() === nome.toLowerCase(),
    )
    return plant ?? null
  }

  async create(data: CreatePlantData) {
    const plant: Plant = { id: this.items.length + 1, ...data }
    this.items.push(plant)
    return plant
  }
}
