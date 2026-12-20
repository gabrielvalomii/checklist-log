import { beforeEach, describe, expect, it } from 'vitest'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryVersoesRepository } from '../../../repositories/in-memory/in-memory-versoes-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { GetVersoes } from './get-versoes.js'

let versoesRepository: InMemoryVersoesRepository
let sut: GetVersoes

describe('GetVersoes', () => {
  beforeEach(async () => {
    versoesRepository = new InMemoryVersoesRepository()
    const checklistsRepository = new InMemoryChecklistsRepository(
      versoesRepository,
    )
    sut = new GetVersoes(versoesRepository, checklistsRepository)
    await checklistsRepository.createWithFirstVersion({
      codigo: 'CK',
      nome: 'Checklist',
      setorId: 1,
    })
  })

  it('USER do setor vê as versões', async () => {
    const { versoes } = await sut.execute(
      makeUser({ perfil: 'USER', setorId: 1 }),
      1,
    )

    expect(versoes.map((v) => v.numeroVersao)).toEqual([1])
  })

  it('USER de outro setor recebe 404', async () => {
    await expect(
      sut.execute(makeUser({ perfil: 'USER', setorId: 2 }), 1),
    ).rejects.toThrow(ChecklistNotFoundError)
  })
})
