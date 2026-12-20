import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { ChecklistCodigoAlreadyExistsError } from '../../../_errors/checklist-errors/checklist-codigo-already-exists-error.js'
import { SetorNotFoundError } from '../../../_errors/setor-errors/setor-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemorySetoresRepository } from '../../../repositories/in-memory/in-memory-setores-repository.js'
import { InMemoryVersoesRepository } from '../../../repositories/in-memory/in-memory-versoes-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { CreateChecklist } from './create-checklist.js'

let versoesRepository: InMemoryVersoesRepository
let checklistsRepository: InMemoryChecklistsRepository
let setoresRepository: InMemorySetoresRepository
let sut: CreateChecklist
const admin = makeUser()
const dados = { codigo: 'CK-01', nome: 'Segurança semanal', setorId: 1 }

describe('CreateChecklist', () => {
  beforeEach(async () => {
    versoesRepository = new InMemoryVersoesRepository()
    checklistsRepository = new InMemoryChecklistsRepository(versoesRepository)
    setoresRepository = new InMemorySetoresRepository()
    sut = new CreateChecklist(checklistsRepository, setoresRepository)
    await setoresRepository.create({ nome: 'Produção', plantId: 1 })
  })

  it('cria o checklist junto com a versão 1 ativa', async () => {
    const { checklist, versao } = await sut.execute(admin, dados)

    expect(checklist).toEqual({ id: 1, ...dados })
    expect(versao).toMatchObject({
      checklistId: checklist.id,
      numeroVersao: 1,
      status: 'ATIVA',
    })
    expect(versoesRepository.items).toHaveLength(1)
  })

  it('não repete o código', async () => {
    await sut.execute(admin, dados)

    await expect(
      sut.execute(admin, { ...dados, nome: 'Outro' }),
    ).rejects.toThrow(ChecklistCodigoAlreadyExistsError)
    expect(versoesRepository.items).toHaveLength(1)
  })

  it('não cria em setor que não existe', async () => {
    await expect(sut.execute(admin, { ...dados, setorId: 99 })).rejects.toThrow(
      SetorNotFoundError,
    )
  })

  it('só ADM cria checklist', async () => {
    await expect(
      sut.execute(makeUser({ perfil: 'USER' }), dados),
    ).rejects.toThrow(AdminOnlyError)
  })
})
