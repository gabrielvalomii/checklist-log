import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import { isAdmin } from '../../auth/is-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

export class GetChecklists {
  constructor(private readonly checklistsRepository: ChecklistsRepository) {}

  // ADM vê todos; USER, só os do próprio setor
  async execute(user: SessionUser) {
    const checklists = await this.checklistsRepository.findMany(
      isAdmin(user) ? {} : { setorId: user.setorId },
    )

    return { checklists }
  }
}
