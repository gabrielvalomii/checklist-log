import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { VersoesRepository } from '../../../repositories/versoes-repository.js'
import { ensureAdmin } from '../../auth/ensure-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

// A versão nova já nasce ATIVA; a que estava ativa vira INATIVA
export class CreateVersao {
  constructor(
    private readonly versoesRepository: VersoesRepository,
    private readonly checklistsRepository: ChecklistsRepository,
  ) {}

  async execute(user: SessionUser, checklistId: number) {
    ensureAdmin(user)

    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError()

    // O findMany vem da maior para a menor: a [0] é a última versão
    const [ultima] = await this.versoesRepository.findMany(checklistId)
    const numeroVersao = (ultima?.numeroVersao ?? 0) + 1

    const versao = await this.versoesRepository.Findcreate({
      checklistId,
      numeroVersao,
      status: 'ATIVA',
    })

    return { versao }
  }
}
