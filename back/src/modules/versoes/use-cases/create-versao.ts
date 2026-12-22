import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { VersaoCodigoAlreadyExistsError } from '../../../_errors/versao-errors/versao-codigo-already-exists-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { VersaoRepository } from '../../../repositories/versao-repository.js'
import { assertAdmin } from '../../auth/assert-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

interface CreateVersaoRequest {
  user: SessionUser
  checklistId: number
  status: string
}

// Creates the next version of a checklist. Only CheckList administrators may
// do it. The code is not sent by the front: it is the highest one + 1.
export class CreateVersao {
  constructor(
    private readonly versaoRepository: VersaoRepository,
    private readonly checklistsRepository: ChecklistsRepository,
  ) {}

  async execute({ user, checklistId }: CreateVersaoRequest) {
    // May this person create? (403)
    assertAdmin(user)

    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError()

    // Próximo código: o da última versão + 1. O findMany vem em ordem
    // crescente, então a última da lista é a maior. Sem versão: 0 + 1 = 1
    const versoes = await this.versaoRepository.findMany(checklistId)
    const ultima = versoes.at(-1)
    const codigo = (ultima?.codigo ?? 0) + 1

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
