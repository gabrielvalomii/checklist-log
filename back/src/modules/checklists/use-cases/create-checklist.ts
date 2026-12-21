import { ChecklistCodeAlreadyExistsError } from '../../../_errors/checklist-errors/checklist-code-already-exists-error.js'
import { SectorNotFoundError } from '../../../_errors/sector-errors/sector-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { SectorsRepository } from '../../../repositories/sectors-repository.js'
import type { VersaoRepository } from '../../../repositories/versao-repository.js'
import { assertAdmin } from '../../auth/assert-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

interface CreateChecklistRequest {
  user: SessionUser
  code: string
  nome: string
  linha: string
  sectorId: number
}

// Creates a checklist with its version 1.0. Only CheckList administrators may
// do it, the code must be unique and the sector must exist.
export class CreateChecklist {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly versaoRepository: VersaoRepository,
    private readonly sectorsRepository: SectorsRepository,
  ) {}

  async execute({ user, code, nome, linha, sectorId }: CreateChecklistRequest) {
    // May this person create? (403)
    assertAdmin(user)

    // Is the code already taken? (409)
    const existing = await this.checklistsRepository.findByCode(code)
    if (existing) throw new ChecklistCodeAlreadyExistsError()

    const sector = await this.sectorsRepository.findById(sectorId)
    if (!sector) throw new SectorNotFoundError() // 404

    const checklist = await this.checklistsRepository.create({
      code,
      nome,
      linha,
      sectorId,
    })

    const versao = await this.versaoRepository.create({
      checklistId: checklist.id,
      codigo: '1.0',
      status: 'active',
    })

    return { checklist, versao }
  }
}
