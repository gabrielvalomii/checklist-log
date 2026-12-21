import type {
  Checklist,
  ChecklistsRepository,
  CreateChecklistData,
} from '../checklists-repository.js'

// Fake repository for unit tests: checklist.Checklist in an array.
export class InMemoryChecklistsRepository implements ChecklistsRepository {
  public items: Checklist[] = []

  async findMany(sectorId: number) {
    return this.items
      .filter((c) => c.sectorId === sectorId)
      .sort((a, b) => a.nome.localeCompare(b.nome))
  }

  async findByCode(code: string) {
    return this.items.find((c) => c.code === code) ?? null
  }

  async findById(id: number) {
    return this.items.find((c) => c.id === id) ?? null
  }

  async create(data: CreateChecklistData) {
    const checklist: Checklist = { id: this.items.length + 1, ...data }
    this.items.push(checklist)
    return checklist
  }
}
