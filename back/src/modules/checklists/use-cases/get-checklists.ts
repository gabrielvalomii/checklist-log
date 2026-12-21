import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'

// All checklists, ordered by name. Anyone with access to the CheckList may
// list them (requireAuth already checked).
export class GetChecklists {
  constructor(private readonly checklistsRepository: ChecklistsRepository) {}

  async execute(sectorId: number) {
    const checklists = await this.checklistsRepository.findMany(sectorId)

    return { checklists }
  }
}
