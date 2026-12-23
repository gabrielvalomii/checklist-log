import type { Pergunta, PerguntasRepository } from '../perguntas-repository.js'

// Fake repository for unit tests: checklist.Perguntas in an array.
export class InMemoryPerguntasRepository implements PerguntasRepository {
  public items: Pergunta[] = []
  // Like an identity column: never reuses an Id, even after a delete
  private nextId = 1

  async findManyByTitulos(tituloIds: number[]) {
    return this.items.filter((p) => tituloIds.includes(p.tituloId))
  }

  // Not in the contract: puts a question in the array, the way the
  // checklists repository saves it in the database. Used by
  // InMemoryChecklistsRepository and by tests that need a question ready
  add(data: Omit<Pergunta, 'id'>) {
    const pergunta: Pergunta = { id: this.nextId++, ...data }
    this.items.push(pergunta)
    return pergunta
  }
}
