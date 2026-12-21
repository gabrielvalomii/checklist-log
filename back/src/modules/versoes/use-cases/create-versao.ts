import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { VersaoCodigoAlreadyExistsError } from '../../../_errors/versao-errors/versao-codigo-already-exists-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { VersaoRepository } from '../../../repositories/versao-repository.js'
import { assertAdmin } from '../../auth/assert-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

interface CreateVersaoRequest {
  user: SessionUser
  checklistId: number
  codigo: string
  status: string
}

// Creates a new version of a checklist. Only CheckList administrators may do
// it, and the code must be unique within the checklist.
export class CreateVersao {
  constructor(
    private readonly versaoRepository: VersaoRepository,
    private readonly checklistsRepository: ChecklistsRepository,
  ) {}

  async execute({ user, checklistId, codigo }: CreateVersaoRequest) {
    // May this person create? (403)
    assertAdmin(user)

    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError()

    // Does this checklist already have a version with this code? (409)
    const existing = await this.versaoRepository.findByCodigo(
      checklistId,
      codigo,
    )
    if (existing) throw new VersaoCodigoAlreadyExistsError()

    const versao = await this.versaoRepository.create({
      checklistId,
      codigo,
      status: 'active',
    })

    return { versao }
  }
}
