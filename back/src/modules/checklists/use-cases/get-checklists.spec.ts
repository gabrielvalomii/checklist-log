import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { GetChecklists } from './get-checklists.js'

let checklistsRepository: InMemoryChecklistsRepository
let sut: GetChecklists

describe('GetChecklists', () => {
  beforeEach(() => {
    checklistsRepository = new InMemoryChecklistsRepository()
    sut = new GetChecklists(checklistsRepository)
  })

  it('returns the checklists of the sector ordered by name', async () => {
    await checklistsRepository.create({
      code: 'S-1',
      nome: 'Vida',
      linha: 'ENN1 L1',
      sectorId: 1,
    })
    await checklistsRepository.create({
      code: 'S-2',
      nome: 'EPI',
      linha: 'ENN1 L1',
      sectorId: 1,
    })

    const { checklists } = await sut.execute(1)

    expect(checklists.map((c) => c.nome)).toEqual(['EPI', 'Vida'])
  })

  it('leaves out checklists of other sectors', async () => {
    await checklistsRepository.create({
      code: 'S-1',
      nome: 'Vida',
      linha: 'ENN1 L1',
      sectorId: 1,
    })
    await checklistsRepository.create({
      code: 'Q-1',
      nome: 'Inspeção',
      linha: 'ENN1 L1',
      sectorId: 2,
    })

    const { checklists } = await sut.execute(2)

    expect(checklists.map((c) => c.code)).toEqual(['Q-1'])
  })

  it('returns an empty list when the sector has none', async () => {
    const { checklists } = await sut.execute(1)

    expect(checklists).toEqual([])
  })
})
