import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { ExecucoesRepository } from '../../../repositories/execucoes-repository.js'

// The history of a checklist: its executions, newest first. Anyone with
// access to the CheckList may see it (requireAuth already checked).
export class GetExecucoes {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly execucoesRepository: ExecucoesRepository,
  ) {}

  async execute(checklistId: number) {
    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError() // 404

    const execucoes = await this.execucoesRepository.findMany(checklistId)

    return { execucoes }
  }
}
