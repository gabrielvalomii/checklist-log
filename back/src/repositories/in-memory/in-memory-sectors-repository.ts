import type { Sector, SectorsRepository } from '../sectors-repository.js'

// Fake repository for unit tests: checklist.Sector in an array. Sectors are
// inserted by hand in the database, so create() exists only for test setup.
export class InMemorySectorsRepository implements SectorsRepository {
  public items: Sector[] = []

  async findManyOfApp() {
    return [...this.items].sort((a, b) => a.id - b.id)
  }

  async findById(id: number) {
    return this.items.find((s) => s.id === id) ?? null
  }

  create(data: Omit<Sector, 'id'>) {
    const sector: Sector = { id: this.items.length + 1, ...data }
    this.items.push(sector)
    return sector
  }
}
