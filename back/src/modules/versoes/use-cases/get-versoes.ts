import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { VersoesRepository } from '../../../repositories/versoes-repository.js'
import { isAdmin } from '../../auth/is-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

export class GetVersoes {
  constructor(
    private readonly versoesRepository: VersoesRepository,
    private readonly checklistsRepository: ChecklistsRepository,
  ) {}

  async execute(user: SessionUser, checklistId: number) {
    const checklist = await this.checklistsRepository.findById(checklistId)

    // USER só enxerga checklists do próprio setor. Responde 404 (e não 403)
    // para não revelar que o checklist existe
    if (!checklist || (!isAdmin(user) && checklist.setorId !== user.setorId)) {
      throw new ChecklistNotFoundError()
    }

    const versoes = await this.versoesRepository.findMany(checklistId)

    return { versoes }
  }
}
