import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { ChecklistCodeAlreadyExistsError } from '../../../_errors/checklist-errors/checklist-code-already-exists-error.js'
import { SectorNotFoundError } from '../../../_errors/sector-errors/sector-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemorySectorsRepository } from '../../../repositories/in-memory/in-memory-sectors-repository.js'
import { InMemoryVersaoRepository } from '../../../repositories/in-memory/in-memory-versao-repository.js'
import type { SessionUser } from '../../auth/session-user.js'
import { CreateChecklist } from './create-checklist.js'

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

// Valid input: sector 1 (Segurança) is created in beforeEach
const input = {
  code: 'S-1',
  nome: 'Checklist Vida',
  linha: 'ENN1 L1',
  sectorId: 1,
}

let checklistsRepository: InMemoryChecklistsRepository
let versaoRepository: InMemoryVersaoRepository
let sectorsRepository: InMemorySectorsRepository
let sut: CreateChecklist

describe('CreateChecklist', () => {
  beforeEach(() => {
    checklistsRepository = new InMemoryChecklistsRepository()
    versaoRepository = new InMemoryVersaoRepository()
    sectorsRepository = new InMemorySectorsRepository()
    sectorsRepository.create({ plantId: 1, nome: 'Segurança' })
    sut = new CreateChecklist(
      checklistsRepository,
      versaoRepository,
      sectorsRepository,
    )
  })

  it('creates a checklist', async () => {
    const { checklist } = await sut.execute({ user: admin, ...input })

    expect(checklist).toEqual({ id: 1, ...input })
    expect(checklistsRepository.items).toHaveLength(1)
  })

  it('creates version 1.0 together with the checklist', async () => {
    const { checklist, versao } = await sut.execute({ user: admin, ...input })

    expect(versao).toEqual({
      id: 1,
      checklistId: checklist.id,
      codigo: '1.0',
      status: 'active',
    })
    expect(versaoRepository.items).toHaveLength(1)
  })

  it('refuses a person who is not ADMIN', async () => {
    await expect(sut.execute({ user, ...input })).rejects.toBeInstanceOf(
      AdminOnlyError,
    )
    expect(checklistsRepository.items).toHaveLength(0)
  })

  it('refuses a code already in use', async () => {
    await checklistsRepository.create(input)

    await expect(
      sut.execute({ user: admin, ...input, nome: 'Outro' }),
    ).rejects.toBeInstanceOf(ChecklistCodeAlreadyExistsError)
  })

  it('creates no version when the checklist is refused', async () => {
    await checklistsRepository.create(input)

    await expect(
      sut.execute({ user: admin, ...input, nome: 'Outro' }),
    ).rejects.toBeInstanceOf(ChecklistCodeAlreadyExistsError)
    expect(versaoRepository.items).toHaveLength(0)
  })

  it('refuses a sector that does not exist (404)', async () => {
    await expect(
      sut.execute({ user: admin, ...input, sectorId: 999 }),
    ).rejects.toBeInstanceOf(SectorNotFoundError)
    expect(checklistsRepository.items).toHaveLength(0)
    expect(versaoRepository.items).toHaveLength(0)
  })
})
