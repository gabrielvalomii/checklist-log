import type {
  CreateVersaoData,
  VersaoRepository,
  versao,
} from '../versao-repository.js'

// Fake repository for unit tests: checklist.Versao in an array.
export class InMemoryVersaoRepository implements VersaoRepository {
  public items: versao[] = []

  async findMany() {
    return [...this.items].sort((a, b) => a.codigo.localeCompare(b.codigo))
  }

  async findById(id: number) {
    return this.items.find((v) => v.id === id) ?? null
  }

  async findByCodigo(checklistId: number, codigo: string) {
    return (
      this.items.find(
        (v) => v.checklistId === checklistId && v.codigo === codigo,
      ) ?? null
    )
  }

  async create(data: CreateVersaoData) {
    // Same default as the Status column in checklist.Versao
    const created: versao = {
      id: this.items.length + 1,
      ...data,
      status: data.status ?? 'inactive',
    }
    this.items.push(created)
    return created
  }
}
