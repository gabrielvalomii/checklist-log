import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { PlantNotFoundError } from '../../../_errors/plant-errors/plant-not-found-error.js'
import { SetorAlreadyExistsError } from '../../../_errors/setor-errors/setor-already-exists-error.js'
import { InMemoryPlantsRepository } from '../../../repositories/in-memory/in-memory-plants-repository.js'
import { InMemorySetoresRepository } from '../../../repositories/in-memory/in-memory-setores-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { CreateSetor } from './create-setor.js'

let setoresRepository: InMemorySetoresRepository
let plantsRepository: InMemoryPlantsRepository
let sut: CreateSetor
const admin = makeUser()

describe('CreateSetor', () => {
  beforeEach(async () => {
    setoresRepository = new InMemorySetoresRepository()
    plantsRepository = new InMemoryPlantsRepository()
    sut = new CreateSetor(setoresRepository, plantsRepository)
    await plantsRepository.create({ nome: 'Osasco' })
  })

  it('cria o setor na planta', async () => {
    const { setor } = await sut.execute(admin, { nome: 'Produção', plantId: 1 })

    expect(setor).toEqual({ id: 1, nome: 'Produção', plantId: 1 })
  })

  it('não cria em planta que não existe', async () => {
    await expect(
      sut.execute(admin, { nome: 'Produção', plantId: 99 }),
    ).rejects.toThrow(PlantNotFoundError)
  })

  it('não repete o nome na mesma planta', async () => {
    await sut.execute(admin, { nome: 'Produção', plantId: 1 })

    await expect(
      sut.execute(admin, { nome: 'produção', plantId: 1 }),
    ).rejects.toThrow(SetorAlreadyExistsError)
  })

  it('só ADM cria setor', async () => {
    await expect(
      sut.execute(makeUser({ perfil: 'USER' }), { nome: 'X', plantId: 1 }),
    ).rejects.toThrow(AdminOnlyError)
  })
})
