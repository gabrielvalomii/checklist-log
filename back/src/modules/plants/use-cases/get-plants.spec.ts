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

  it('retorna as plantas ordenadas por nome', async () => {
    plantsRepository.items.push(
      { id: 1, nome: 'Osasco' },
      { id: 2, nome: 'Campo Largo' },
    )

    const { plants } = await sut.execute()

    expect(plants.map((plant) => plant.nome)).toEqual(['Campo Largo', 'Osasco'])
  })

  it('retorna lista vazia quando não há plantas', async () => {
    const { plants } = await sut.execute()

    expect(plants).toEqual([])
  })
})
