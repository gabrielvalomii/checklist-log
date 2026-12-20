import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryVersoesRepository } from '../../../repositories/in-memory/in-memory-versoes-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { GetChecklists } from './get-checklists.js'

let checklistsRepository: InMemoryChecklistsRepository
let sut: GetChecklists

describe('GetChecklists', () => {
  beforeEach(async () => {
    checklistsRepository = new InMemoryChecklistsRepository(
      new InMemoryVersoesRepository(),
    )
    sut = new GetChecklists(checklistsRepository)
    await checklistsRepository.createWithFirstVersion({
      codigo: 'A',
      nome: 'Do setor 1',
      setorId: 1,
    })
    await checklistsRepository.createWithFirstVersion({
      codigo: 'B',
      nome: 'Do setor 2',
      setorId: 2,
    })
  })

  it('ADM vê todos', async () => {
    const { checklists } = await sut.execute(makeUser({ perfil: 'ADM' }))

    expect(checklists).toHaveLength(2)
  })

  it('USER vê só os do próprio setor', async () => {
    const { checklists } = await sut.execute(
      makeUser({ perfil: 'USER', setorId: 2 }),
    )

    expect(checklists.map((c) => c.codigo)).toEqual(['B'])
  })
})
