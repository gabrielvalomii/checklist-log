import type { Titulo, TitulosRepository } from '../titulos-repository.js'

// Fake repository for unit tests: checklist.Titulos in an array.
export class InMemoryTitulosRepository implements TitulosRepository {
  public items: Titulo[] = []
  // Like an identity column: never reuses an Id, even after a delete
  private nextId = 1

  async findUltimaVersao(checklistId: number) {
    const versoes = this.items
      .filter((t) => t.checklistId === checklistId)
      .map((t) => t.versao)

    return versoes.length > 0 ? Math.max(...versoes) : null
  }

  async findMany(checklistId: number, versao: number) {
    return this.items.filter(
      (t) => t.checklistId === checklistId && t.versao === versao,
    )
  }

  // Not in the contract: puts a title in the array, the way the checklists
  // repository saves it in the database. Used by InMemoryChecklistsRepository
  // and by tests that need a title ready
  add(data: Omit<Titulo, 'id'>) {
    const titulo: Titulo = { id: this.nextId++, ...data }
    this.items.push(titulo)
    return titulo
  }
}
