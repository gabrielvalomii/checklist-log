import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { VersaoCodigoAlreadyExistsError } from '../../../_errors/versao-errors/versao-codigo-already-exists-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryVersaoRepository } from '../../../repositories/in-memory/in-memory-versao-repository.js'
import type { SessionUser } from '../../auth/session-user.js'
import { CreateVersao } from './create-versao.js'

const admin: SessionUser = {
  employeeNumber: '1001',
  displayName: 'Ana Admin',
  roles: ['ADMIN'],
  isAdmin: true,
}
const user: SessionUser = {
  employeeNumber: '1002',
  displayName: 'Bruno User',
  roles: ['USER'],
  isAdmin: false,
}

let versaoRepository: InMemoryVersaoRepository
let checklistsRepository: InMemoryChecklistsRepository
let sut: CreateVersao

describe('CreateVersao', () => {
  beforeEach(async () => {
    versaoRepository = new InMemoryVersaoRepository()
    checklistsRepository = new InMemoryChecklistsRepository()
    sut = new CreateVersao(versaoRepository, checklistsRepository)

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

  it('creates a version of the checklist', async () => {
    const { versao } = await sut.execute({
      user: admin,
      checklistId: 1,
      codigo: '2.0',
      status: 'active',
    })

    expect(versao).toEqual({
      id: 1,
      checklistId: 1,
      codigo: '2.0',
      status: 'active',
    })
    expect(versaoRepository.items).toHaveLength(1)
  })

  it('lets a checklist have several versions', async () => {
    await sut.execute({
      user: admin,
      checklistId: 1,
      codigo: '1.0',
      status: 'active',
    })
    await sut.execute({
      user: admin,
      checklistId: 1,
      codigo: '2.0',
      status: 'active',
    })

    expect(versaoRepository.items.map((v) => v.codigo)).toEqual(['1.0', '2.0'])
  })

  it('refuses a person who is not ADMIN', async () => {
    await expect(
      sut.execute({ user, checklistId: 1, codigo: '2.0', status: 'active' }),
    ).rejects.toBeInstanceOf(AdminOnlyError)
    expect(versaoRepository.items).toHaveLength(0)
  })

  it('refuses a code already used in the same checklist', async () => {
    await sut.execute({
      user: admin,
      checklistId: 1,
      codigo: '1.0',
      status: 'active',
    })

    await expect(
      sut.execute({
        user: admin,
        checklistId: 1,
        codigo: '1.0',
        status: 'active',
      }),
    ).rejects.toBeInstanceOf(VersaoCodigoAlreadyExistsError)
    expect(versaoRepository.items).toHaveLength(1)
  })

  it('accepts the same code in another checklist', async () => {
    await sut.execute({
      user: admin,
      checklistId: 1,
      codigo: '1.0',
      status: 'active',
    })
    await sut.execute({
      user: admin,
      checklistId: 2,
      codigo: '1.0',
      status: 'active',
    })

    expect(versaoRepository.items).toHaveLength(2)
  })

  it('answers 404 when the checklist does not exist', async () => {
    await expect(
      sut.execute({
        user: admin,
        checklistId: 999,
        codigo: '1.0',
        status: 'active',
      }),
    ).rejects.toMatchObject({ statusCode: 404 })
    expect(versaoRepository.items).toHaveLength(0)
  })
})
