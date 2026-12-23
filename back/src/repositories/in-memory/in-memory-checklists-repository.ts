import type {
  Checklist,
  ChecklistsRepository,
  CreateChecklistData,
  CreateChecklistTitulo,
  UpdateChecklistData,
} from '../checklists-repository.js'
import { InMemoryPerguntasRepository } from './in-memory-perguntas-repository.js'
import { InMemoryTitulosRepository } from './in-memory-titulos-repository.js'

// Fake repository for unit tests: checklist.Checklist in an array.
export class InMemoryChecklistsRepository implements ChecklistsRepository {
  public items: Checklist[] = []

  // Where the titles and questions go; tests that read them pass the same
  // instances
  constructor(
    private readonly titulosRepository = new InMemoryTitulosRepository(),
    private readonly perguntasRepository = new InMemoryPerguntasRepository(),
  ) {}

  async findMany(sectorId: number) {
    return this.items
      .filter((c) => c.sectorId === sectorId)
      .sort((a, b) => a.nome.localeCompare(b.nome))
  }

  async findById(id: number) {
    return this.items.find((c) => c.id === id) ?? null
  }

  async create({ titulos, ...data }: CreateChecklistData) {
    const checklist: Checklist = { id: this.items.length + 1, ...data }
    this.items.push(checklist)
    await this.gravarTitulos(checklist.id, 1, titulos)
    return checklist
  }

  async update({
    id,
    versao,
    substituirVersao,
    titulos,
    ...data
  }: UpdateChecklistData) {
    const checklist = this.items.find((c) => c.id === id)
    if (!checklist) throw new Error('checklist not found')
    Object.assign(checklist, data)

    if (substituirVersao) {
      const ids = this.titulosRepository.items
        .filter((t) => t.checklistId === id && t.versao === versao)
        .map((t) => t.id)
      this.perguntasRepository.items = this.perguntasRepository.items.filter(
        (p) => !ids.includes(p.tituloId),
      )
      this.titulosRepository.items = this.titulosRepository.items.filter(
        (t) => !ids.includes(t.id),
      )
    }

    await this.gravarTitulos(id, versao, titulos)
    return checklist
  }

  private async gravarTitulos(
    checklistId: number,
    versao: number,
    titulos: CreateChecklistTitulo[],
  ) {
    for (const t of titulos) {
      const titulo = this.titulosRepository.add({
        checklistId,
        nome: t.nome,
        versao,
      })
      for (const p of t.perguntas) {
        this.perguntasRepository.add({ ...p, tituloId: titulo.id })
      }
    }
  }
}
