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
      nome: 'Vida',
      sectorId: 1,
      tipoInspecao: 'MENSAL',
      linha: 'ENN1 L1',
      titulos: [],
    })
    await checklistsRepository.create({
      nome: 'EPI',
      sectorId: 1,
      tipoInspecao: 'MENSAL',
      linha: 'ENN1 L1',
      titulos: [],
    })

    const { checklists } = await sut.execute(1)

    expect(checklists.map((c) => c.nome)).toEqual(['EPI', 'Vida'])
  })

  it('leaves out checklists of other sectors', async () => {
    await checklistsRepository.create({
      nome: 'Vida',
      sectorId: 1,
      tipoInspecao: 'MENSAL',
      linha: 'ENN1 L1',
      titulos: [],
    })
    await checklistsRepository.create({
      nome: 'Inspeção',
      sectorId: 2,
      tipoInspecao: 'MENSAL',
      linha: 'ENN1 L1',
      titulos: [],
    })

    const { checklists } = await sut.execute(2)

    expect(checklists.map((c) => c.nome)).toEqual(['Inspeção'])
  })

  it('returns an empty list when the sector has none', async () => {
    const { checklists } = await sut.execute(1)

    expect(checklists).toEqual([])
  })
})
