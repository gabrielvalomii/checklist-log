import { beforeEach, describe, expect, it } from 'vitest'
import { InMemorySectorsRepository } from '../../../repositories/in-memory/in-memory-sectors-repository.js'
import { GetSectors } from './get-sectors.js'

let sectorsRepository: InMemorySectorsRepository
let sut: GetSectors

describe('GetSectors', () => {
  beforeEach(() => {
    sectorsRepository = new InMemorySectorsRepository()
    sut = new GetSectors(sectorsRepository)
  })

  it('returns the registered sectors ordered by id', async () => {
    sectorsRepository.create({ plantId: 1, nome: 'Segurança' })
    sectorsRepository.create({ plantId: 1, nome: 'Qualidade' })
    sectorsRepository.create({ plantId: 2, nome: 'Logística' })

    const { sectors } = await sut.execute()

    expect(sectors).toEqual([
      { id: 1, plantId: 1, nome: 'Segurança' },
      { id: 2, plantId: 1, nome: 'Qualidade' },
      { id: 3, plantId: 2, nome: 'Logística' },
    ])
  })

  it('returns an empty list when no sector is registered', async () => {
    const { sectors } = await sut.execute()

    expect(sectors).toEqual([])
  })
})
