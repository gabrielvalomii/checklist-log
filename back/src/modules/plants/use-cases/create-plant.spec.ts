import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { PlantAlreadyExistsError } from '../../../_errors/plant-errors/plant-already-exists-error.js'
import { InMemoryPlantsRepository } from '../../../repositories/in-memory/in-memory-plants-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { CreatePlant } from './create-plant.js'

let plantsRepository: InMemoryPlantsRepository
let sut: CreatePlant
const admin = makeUser()

describe('CreatePlant', () => {
  beforeEach(() => {
    plantsRepository = new InMemoryPlantsRepository()
    sut = new CreatePlant(plantsRepository)
  })

  it('grava a planta e devolve com o id', async () => {
    const { plant } = await sut.execute(admin, { nome: 'Campo Largo' })

    expect(plant).toEqual({ id: 1, nome: 'Campo Largo' })
    expect(plantsRepository.items).toEqual([plant])
  })

  it('não cria planta com nome repetido', async () => {
    await sut.execute(admin, { nome: 'Campo Largo' })

    await expect(sut.execute(admin, { nome: 'campo largo' })).rejects.toThrow(
      PlantAlreadyExistsError,
    )
    expect(plantsRepository.items).toHaveLength(1)
  })

  it('só ADM cria planta', async () => {
    await expect(
      sut.execute(makeUser({ perfil: 'USER' }), { nome: 'Osasco' }),
    ).rejects.toThrow(AdminOnlyError)
  })
})
