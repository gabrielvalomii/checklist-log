import type { SectorsRepository } from '../../../repositories/sectors-repository.js'

// Sectors (Segurança, Qualidade, Logística...) for the sector dropdown.
// They are inserted by hand in checklist.Sector, so there is no create.
// Anyone with access to the CheckList may list them (requireAuth already checked).
export class GetSectors {
  constructor(private readonly sectorsRepository: SectorsRepository) {}

  async execute() {
    const sectors = await this.sectorsRepository.findManyOfApp()

    return { sectors }
  }
}
