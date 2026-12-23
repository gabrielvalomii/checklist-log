import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { SectorNotFoundError } from '../../../_errors/sector-errors/sector-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { InMemorySectorsRepository } from '../../../repositories/in-memory/in-memory-sectors-repository.js'
import { InMemoryTitulosRepository } from '../../../repositories/in-memory/in-memory-titulos-repository.js'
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
const dados = {
  nome: 'Inspeção de EPI',
  sectorId: 1,
  tipoInspecao: 'SEMANAL',
  linha: 'ENN1 L1',
}
// Two titles: cabeça with two questions, mãos with one
const input = {
  ...dados,
  titulos: [
    {
      nome: 'Cabeça',
      perguntas: [
        { pergunta: 'Capacete', descricao: 'Está usando capacete' },
        { pergunta: 'Óculos', descricao: '' },
      ],
    },
    { nome: 'Mãos', perguntas: [{ pergunta: 'Luvas' }] },
  ],
}

let titulosRepository: InMemoryTitulosRepository
let perguntasRepository: InMemoryPerguntasRepository
let checklistsRepository: InMemoryChecklistsRepository
let sectorsRepository: InMemorySectorsRepository
let sut: CreateChecklist

describe('CreateChecklist', () => {
  beforeEach(() => {
    titulosRepository = new InMemoryTitulosRepository()
    perguntasRepository = new InMemoryPerguntasRepository()
    checklistsRepository = new InMemoryChecklistsRepository(
      titulosRepository,
      perguntasRepository,
    )
    sectorsRepository = new InMemorySectorsRepository()
    sectorsRepository.create({ plantId: 1, nome: 'Segurança' })
    sut = new CreateChecklist(checklistsRepository, sectorsRepository)
  })

  it('creates the checklist with its titles and questions', async () => {
    const { checklist } = await sut.execute({ user: admin, ...input })

    expect(checklist).toEqual({ id: 1, ...dados })
    // The titles point to the checklist, all in version 1
    expect(titulosRepository.items).toEqual([
      { id: 1, checklistId: 1, nome: 'Cabeça', versao: 1 },
      { id: 2, checklistId: 1, nome: 'Mãos', versao: 1 },
    ])
    // The questions point to their title; empty or missing description = null
    expect(perguntasRepository.items).toEqual([
      {
        id: 1,
        tituloId: 1,
        pergunta: 'Capacete',
        descricao: 'Está usando capacete',
      },
      { id: 2, tituloId: 1, pergunta: 'Óculos', descricao: null },
      { id: 3, tituloId: 2, pergunta: 'Luvas', descricao: null },
    ])
  })

  it('refuses a person who is not ADMIN', async () => {
    await expect(sut.execute({ user, ...input })).rejects.toBeInstanceOf(
      AdminOnlyError,
    )
    expect(checklistsRepository.items).toHaveLength(0)
  })

  it('refuses a sector that does not exist (404)', async () => {
    await expect(
      sut.execute({ user: admin, ...input, sectorId: 999 }),
    ).rejects.toBeInstanceOf(SectorNotFoundError)
    expect(checklistsRepository.items).toHaveLength(0)
    expect(titulosRepository.items).toHaveLength(0)
  })
})
