import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { VersaoRepository } from '../../../repositories/versao-repository.js'

// All versions of a checklist, ordered by code (1, 2, 3...). Anyone with
// access to the CheckList may list them (requireAuth already checked).
export class GetVersoes {
  constructor(
    private readonly versaoRepository: VersaoRepository,
    private readonly checklistsRepository: ChecklistsRepository,
  ) {}

  async execute(checklistId: number) {
    // Checklist que não existe responde 404, e não uma lista vazia
    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError()

    const versoes = await this.versaoRepository.findMany(checklistId)

    return { versoes }
  }
}
