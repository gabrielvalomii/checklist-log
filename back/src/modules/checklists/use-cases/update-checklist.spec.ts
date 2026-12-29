import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { SectorNotFoundError } from '../../../_errors/sector-errors/sector-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryExecucoesRepository } from '../../../repositories/in-memory/in-memory-execucoes-repository.js'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { InMemorySectorsRepository } from '../../../repositories/in-memory/in-memory-sectors-repository.js'
import { InMemoryTitulosRepository } from '../../../repositories/in-memory/in-memory-titulos-repository.js'
import type { SessionUser } from '../../auth/session-user.js'
import { UpdateChecklist } from './update-checklist.js'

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

const dados = {
  nome: 'Inspeção de EPI',
  sectorId: 1,
  tipoInspecao: 'SEMANAL',
  linha: 'ENN1 L1',
}

// The edited form: Cabeça with one more question (Protetor)
const editado = {
  ...dados,
  nome: 'Inspeção de EPI (revisada)',
  titulos: [
    {
      nome: 'Cabeça',
      perguntas: [{ pergunta: 'Capacete' }, { pergunta: 'Protetor' }],
    },
  ],
}

let titulosRepository: InMemoryTitulosRepository
let perguntasRepository: InMemoryPerguntasRepository
let checklistsRepository: InMemoryChecklistsRepository
let sectorsRepository: InMemorySectorsRepository
let execucoesRepository: InMemoryExecucoesRepository
let sut: UpdateChecklist

describe('UpdateChecklist', () => {
  beforeEach(async () => {
    titulosRepository = new InMemoryTitulosRepository()
    perguntasRepository = new InMemoryPerguntasRepository()
    checklistsRepository = new InMemoryChecklistsRepository(
      titulosRepository,
      perguntasRepository,
    )
    sectorsRepository = new InMemorySectorsRepository()
    execucoesRepository = new InMemoryExecucoesRepository()
    sectorsRepository.create({ plantId: 1, nome: 'Segurança' })
    // Version 1: Cabeça > Capacete
    await checklistsRepository.create({
      ...dados,
      titulos: [
        {
          nome: 'Cabeça',
          perguntas: [{ pergunta: 'Capacete', descricao: null }],
        },
      ],
    })
    sut = new UpdateChecklist(
      checklistsRepository,
      sectorsRepository,
      titulosRepository,
      execucoesRepository,
    )
  })

  it('replaces the version in place when nobody answered it', async () => {
    const result = await sut.execute({
      user: admin,
      checklistId: 1,
      ...editado,
    })

    expect(result).toMatchObject({ versao: 1, versaoNova: false })
    expect(result.checklist.nome).toBe('Inspeção de EPI (revisada)')
    // The old title/question are gone; only the new form, still version 1
    expect(titulosRepository.items.map((t) => [t.nome, t.versao])).toEqual([
      ['Cabeça', 1],
    ])
    expect(perguntasRepository.items.map((p) => p.pergunta)).toEqual([
      'Capacete',
      'Protetor',
    ])
  })

  it('creates a new version when the active one has answers', async () => {
    await execucoesRepository.create({
      checklistId: 1,
      versao: 1,
      inspetorResponsavel: 'João',
      employeeNumber: '1002',
      respostas: [],
    })

    const result = await sut.execute({
      user: admin,
      checklistId: 1,
      ...editado,
    })

    expect(result).toMatchObject({ versao: 2, versaoNova: true })
    // Version 1 stays untouched for the history; version 2 is the new form
    expect(titulosRepository.items.map((t) => [t.id, t.versao])).toEqual([
      [1, 1],
      [2, 2],
    ])
    expect(
      perguntasRepository.items.map((p) => [p.tituloId, p.pergunta]),
    ).toEqual([
      [1, 'Capacete'],
      [2, 'Capacete'],
      [2, 'Protetor'],
    ])
  })

  it('creates version 1 when the checklist never had questions', async () => {
    await checklistsRepository.create({ ...dados, titulos: [] })

    const result = await sut.execute({
      user: admin,
      checklistId: 2,
      ...editado,
    })

    expect(result).toMatchObject({ versao: 1, versaoNova: true })
  })

  it('refuses a person who is not ADMIN', async () => {
    await expect(
      sut.execute({ user, checklistId: 1, ...editado }),
    ).rejects.toBeInstanceOf(AdminOnlyError)
  })

  it('refuses a checklist that does not exist (404)', async () => {
    await expect(
      sut.execute({ user: admin, checklistId: 999, ...editado }),
    ).rejects.toBeInstanceOf(ChecklistNotFoundError)
  })

  it('refuses a sector that does not exist (404)', async () => {
    await expect(
      sut.execute({ user: admin, checklistId: 1, ...editado, sectorId: 999 }),
    ).rejects.toBeInstanceOf(SectorNotFoundError)
  })
})
