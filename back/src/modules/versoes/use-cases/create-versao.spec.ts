import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryVersoesRepository } from '../../../repositories/in-memory/in-memory-versoes-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { CreateVersao } from './create-versao.js'

let versoesRepository: InMemoryVersoesRepository
let checklistsRepository: InMemoryChecklistsRepository
let sut: CreateVersao
const admin = makeUser()

describe('CreateVersao', () => {
  beforeEach(async () => {
    versoesRepository = new InMemoryVersoesRepository()
    checklistsRepository = new InMemoryChecklistsRepository(versoesRepository)
    sut = new CreateVersao(versoesRepository, checklistsRepository)
    // Checklist 1 com a versão 1 (ativa) e uma pergunta
    await checklistsRepository.createWithFirstVersion({
      codigo: 'CK',
      nome: 'Checklist',
      setorId: 1,
    })
    versoesRepository.perguntas.push({
      id: 1,
      versaoId: 1,
      ordem: 1,
      descricao: 'Extintor no lugar?',
      tipoResposta: 'OK_NOK',
      obrigatoria: true,
    })
  })

  it('cria a versão 2 inativa, copiando as perguntas da 1', async () => {
    const { versao } = await sut.execute(admin, 1)

    expect(versao).toMatchObject({ numeroVersao: 2, status: 'INATIVA' })
    const copiadas = versoesRepository.perguntas.filter(
      (p) => p.versaoId === versao.id,
    )
    expect(copiadas.map((p) => p.descricao)).toEqual(['Extintor no lugar?'])
  })

  it('a versão 1 continua ativa', async () => {
    await sut.execute(admin, 1)

    expect(versoesRepository.items[0]?.status).toBe('ATIVA')
  })

  it('não cria para checklist que não existe', async () => {
    await expect(sut.execute(admin, 99)).rejects.toThrow(ChecklistNotFoundError)
  })

  it('só ADM cria versão', async () => {
    await expect(sut.execute(makeUser({ perfil: 'USER' }), 1)).rejects.toThrow(
      AdminOnlyError,
    )
  })
})
