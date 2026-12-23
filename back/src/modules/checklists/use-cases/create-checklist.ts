import { SectorNotFoundError } from '../../../_errors/sector-errors/sector-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { SectorsRepository } from '../../../repositories/sectors-repository.js'
import { assertAdmin } from '../../auth/assert-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

interface CreateChecklistRequest {
  user: SessionUser
  nome: string
  sectorId: number
  tipoInspecao: string
  linha: string
  titulos: {
    nome: string
    perguntas: { pergunta: string; descricao?: string | null }[]
  }[]
}

// Creates a checklist with its titles and questions, all in one request and
// one transaction. Only CheckList administrators may do it and the sector
// must exist.
export class CreateChecklist {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly sectorsRepository: SectorsRepository,
  ) {}

  async execute({
    user,
    nome,
    sectorId,
    tipoInspecao,
    linha,
    titulos,
  }: CreateChecklistRequest) {
    // May this person create? (403)
    assertAdmin(user)

    const sector = await this.sectorsRepository.findById(sectorId)
    if (!sector) throw new SectorNotFoundError() // 404

    const checklist = await this.checklistsRepository.create({
      nome,
      sectorId,
      tipoInspecao,
      linha,
      titulos: titulos.map((t) => ({
        nome: t.nome,
        perguntas: t.perguntas.map((p) => ({
          pergunta: p.pergunta,
          // An empty or missing description is saved as NULL
          descricao: p.descricao || null,
        })),
      })),
    })

    return { checklist }
  }
}
