import { beforeEach, describe, expect, it } from 'vitest'
import { InvalidCredentialsError } from '../../../_errors/auth-errors/invalid-credentials-error.js'
import { InMemoryUsuariosRepository } from '../../../repositories/in-memory/in-memory-usuarios-repository.js'
import { hashPassword } from '../../../shared/password.js'
import { Authenticate } from './authenticate.js'

let usuariosRepository: InMemoryUsuariosRepository
let sut: Authenticate

describe('Authenticate', () => {
  beforeEach(async () => {
    usuariosRepository = new InMemoryUsuariosRepository()
    sut = new Authenticate(usuariosRepository)
    await usuariosRepository.create({
      nome: 'Ana',
      matricula: '123',
      senhaHash: await hashPassword('senha-certa'),
      perfil: 'USER',
      setorId: 1,
    })
  })

  it('entra com matrícula e senha certas, sem devolver o hash', async () => {
    const { user } = await sut.execute({
      matricula: '123',
      senha: 'senha-certa',
    })

    expect(user).toEqual({
      id: 1,
      nome: 'Ana',
      matricula: '123',
      perfil: 'USER',
      setorId: 1,
    })
  })

  it('recusa senha errada', async () => {
    await expect(
      sut.execute({ matricula: '123', senha: 'senha-errada' }),
    ).rejects.toThrow(InvalidCredentialsError)
  })

  it('recusa matrícula que não existe, com o mesmo erro', async () => {
    await expect(
      sut.execute({ matricula: '999', senha: 'senha-certa' }),
    ).rejects.toThrow(InvalidCredentialsError)
  })
})
