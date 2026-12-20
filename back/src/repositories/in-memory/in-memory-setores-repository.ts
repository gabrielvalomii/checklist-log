import type {
  CreateSetorData,
  Setor,
  SetoresRepository,
} from '../setores-repository.js'

export class InMemorySetoresRepository implements SetoresRepository {
  public items: Setor[] = []

  async findMany({ plantId }: { plantId?: number }) {
    return this.items
      .filter((item) => plantId === undefined || item.plantId === plantId)
      .toSorted((a, b) => a.nome.localeCompare(b.nome))
  }

  async findById(id: number) {
    return this.items.find((item) => item.id === id) ?? null
  }

  async findByNome(plantId: number, nome: string) {
    const setor = this.items.find(
      (item) =>
        item.plantId === plantId &&
        item.nome.toLowerCase() === nome.toLowerCase(),
    )
    return setor ?? null
  }

  async create(data: CreateSetorData) {
    const setor: Setor = { id: this.items.length + 1, ...data }
    this.items.push(setor)
    return setor
  }
}
