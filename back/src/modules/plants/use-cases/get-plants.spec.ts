import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryPlantsRepository } from '../../../repositories/in-memory/in-memory-plants-repository.js'
import { GetPlants } from './get-plants.js'

let plantsRepository: InMemoryPlantsRepository
let sut: GetPlants

describe('GetPlants', () => {
  beforeEach(() => {
    plantsRepository = new InMemoryPlantsRepository()
    sut = new GetPlants(plantsRepository)
  })

  it('returns the active plants linked to the CheckList, ordered by name', async () => {
    plantsRepository.create({ name: 'Osasco', slug: 'osasco' })
    plantsRepository.create({ name: 'Campo Largo', slug: 'campo-largo' })

    const { plants } = await sut.execute()

    expect(plants.map((p) => p.name)).toEqual(['Campo Largo', 'Osasco'])
  })

  it('leaves out plants not linked to the CheckList', async () => {
    plantsRepository.create({ name: 'Osasco', slug: 'osasco' })
    plantsRepository.create(
      { name: 'Monterrey', slug: 'monterrey' },
      { linked: false },
    )

    const { plants } = await sut.execute()

    expect(plants.map((p) => p.name)).toEqual(['Osasco'])
  })

  it('leaves out inactive plants', async () => {
    plantsRepository.create({ name: 'Osasco', slug: 'osasco', active: false })

    const { plants } = await sut.execute()

    expect(plants).toEqual([])
  })
})
