import type {
  Checklist,
  ChecklistsRepository,
  CreateChecklistData,
} from '../checklists-repository.js'
import type { InMemoryVersoesRepository } from './in-memory-versoes-repository.js'

export class InMemoryChecklistsRepository implements ChecklistsRepository {
  public items: Checklist[] = []

  // Recebe o de versões porque o create grava nas duas "tabelas"
  constructor(private readonly versoesRepository: InMemoryVersoesRepository) {}

  async findMany({ setorId }: { setorId?: number }) {
    return this.items
      .filter((item) => setorId === undefined || item.setorId === setorId)
      .toSorted((a, b) => a.nome.localeCompare(b.nome))
  }

  async findById(id: number) {
    return this.items.find((item) => item.id === id) ?? null
  }

  async findByCodigo(codigo: string) {
    return this.items.find((item) => item.codigo === codigo) ?? null
  }

  async createWithFirstVersion(data: CreateChecklistData) {
    const checklist: Checklist = { id: this.items.length + 1, ...data }
    this.items.push(checklist)

    const versao = this.versoesRepository.add({
      checklistId: checklist.id,
      numeroVersao: 1,
      status: 'ATIVA',
    })

    return { checklist, versao }
  }
}
