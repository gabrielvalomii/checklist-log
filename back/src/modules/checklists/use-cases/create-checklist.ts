import { ChecklistCodigoAlreadyExistsError } from '../../../_errors/checklist-errors/checklist-codigo-already-exists-error.js'
import { SetorNotFoundError } from '../../../_errors/setor-errors/setor-not-found-error.js'
import type {
  ChecklistsRepository,
  CreateChecklistData,
} from '../../../repositories/checklists-repository.js'
import type { SetoresRepository } from '../../../repositories/setores-repository.js'
import { ensureAdmin } from '../../auth/ensure-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

export class CreateChecklist {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly setoresRepository: SetoresRepository,
  ) {}

  async execute(user: SessionUser, data: CreateChecklistData) {
    ensureAdmin(user)

    const setor = await this.setoresRepository.findById(data.setorId)
    if (!setor) throw new SetorNotFoundError()

    const codigoEmUso = await this.checklistsRepository.findByCodigo(
      data.codigo,
    )
    if (codigoEmUso) throw new ChecklistCodigoAlreadyExistsError()

    // Checklist novo já nasce com a versão 1, ATIVA
    const { checklist, versao } =
      await this.checklistsRepository.createWithFirstVersion(data)

    return { checklist, versao }
  }
}
