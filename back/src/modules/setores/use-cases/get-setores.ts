import type { SetoresRepository } from '../../../repositories/setores-repository.js'

export class GetSetores {
  constructor(private readonly setoresRepository: SetoresRepository) {}

  async execute(filtro: { plantId?: number }) {
    const setores = await this.setoresRepository.findMany(filtro)

    return { setores }
  }
}
