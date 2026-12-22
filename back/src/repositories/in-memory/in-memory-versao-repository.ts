import type {
  CreateVersaoData,
  VersaoRepository,
  versao,
} from '../versao-repository.js'

// Fake repository for unit tests: checklist.Versao in an array.
export class InMemoryVersaoRepository implements VersaoRepository {
  public items: versao[] = []

  async findMany(checklistId: number) {
    return this.items
      .filter((v) => v.checklistId === checklistId)
      .sort((a, b) => a.codigo - b.codigo)
  }

  async findById(id: number) {
    return this.items.find((v) => v.id === id) ?? null
  }

  async findByCodigo(checklistId: number, codigo: number) {
    return (
      this.items.find(
        (v) => v.checklistId === checklistId && v.codigo === codigo,
      ) ?? null
    )
  }

  async create(data: CreateVersaoData) {
    // Igual ao mssql: a nova ativa desativa a que estava ativa no checklist
    if (data.status === 'active') {
      for (const v of this.items) {
        if (v.checklistId === data.checklistId) v.status = 'inactive'
      }
    }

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
