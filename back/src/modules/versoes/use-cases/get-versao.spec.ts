import { beforeEach, describe, expect, it } from 'vitest'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryVersaoRepository } from '../../../repositories/in-memory/in-memory-versao-repository.js'
import { GetVersoes } from './get-versao.js'

let versaoRepository: InMemoryVersaoRepository
let checklistsRepository: InMemoryChecklistsRepository
let sut: GetVersoes

describe('GetVersoes', () => {
  beforeEach(async () => {
    versaoRepository = new InMemoryVersaoRepository()
    checklistsRepository = new InMemoryChecklistsRepository()
    sut = new GetVersoes(versaoRepository, checklistsRepository)

    // Two checklists: id 1 (SEG) and id 2 (MAN)
    await checklistsRepository.create({
      code: 'SEG',
      nome: 'Segurança',
      linha: 'ENN1 L1',
      sectorId: 1,
    })
    await checklistsRepository.create({
      code: 'MAN',
      nome: 'Manutenção',
      linha: 'ENN1 L1',
      sectorId: 2,
    })
  })

  it('lists the versions of the checklist ordered by code', async () => {
    await versaoRepository.create({ checklistId: 1, codigo: 2 })
    await versaoRepository.create({ checklistId: 1, codigo: 1 })

    const { versoes } = await sut.execute(1)

    expect(versoes.map((v) => v.codigo)).toEqual([1, 2])
  })

  it('does not bring versions of another checklist', async () => {
    await versaoRepository.create({ checklistId: 1, codigo: 1 })
    await versaoRepository.create({ checklistId: 2, codigo: 1 })

    const { versoes } = await sut.execute(1)

    expect(versoes).toHaveLength(1)
    expect(versoes[0]?.checklistId).toBe(1)
  })

  it('returns an empty list when the checklist has no versions', async () => {
    const { versoes } = await sut.execute(2)

    expect(versoes).toEqual([])
  })

  it('answers 404 when the checklist does not exist', async () => {
    await expect(sut.execute(999)).rejects.toBeInstanceOf(
      ChecklistNotFoundError,
    )
  })
})
