import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { SetorNotFoundError } from '../../../_errors/setor-errors/setor-not-found-error.js'
import { MatriculaAlreadyExistsError } from '../../../_errors/usuario-errors/matricula-already-exists-error.js'
import { InMemorySetoresRepository } from '../../../repositories/in-memory/in-memory-setores-repository.js'
import { InMemoryUsuariosRepository } from '../../../repositories/in-memory/in-memory-usuarios-repository.js'
import { verifyPassword } from '../../../shared/password.js'
import { makeUser } from '../../../test/make-user.js'
import { CreateUsuario } from './create-usuario.js'

let usuariosRepository: InMemoryUsuariosRepository
let setoresRepository: InMemorySetoresRepository
let sut: CreateUsuario
const admin = makeUser()
const novo = {
  nome: 'Bia',
  matricula: '200',
  senha: '12345678',
  perfil: 'USER' as const,
  setorId: 1,
}

describe('CreateUsuario', () => {
  beforeEach(async () => {
    usuariosRepository = new InMemoryUsuariosRepository()
    setoresRepository = new InMemorySetoresRepository()
    sut = new CreateUsuario(usuariosRepository, setoresRepository)
    await setoresRepository.create({ nome: 'Produção', plantId: 1 })
  })

  it('cria o usuário guardando só o hash da senha', async () => {
    const { usuario } = await sut.execute(admin, novo)

    expect(usuario).not.toHaveProperty('senhaHash')
    const gravado = usuariosRepository.items[0]
    expect(gravado?.senhaHash).not.toBe('12345678')
    expect(await verifyPassword('12345678', gravado?.senhaHash ?? '')).toBe(
      true,
    )
  })

  it('não repete a matrícula', async () => {
    await sut.execute(admin, novo)

    await expect(sut.execute(admin, novo)).rejects.toThrow(
      MatriculaAlreadyExistsError,
    )
  })

  it('não cria em setor que não existe', async () => {
    await expect(sut.execute(admin, { ...novo, setorId: 99 })).rejects.toThrow(
      SetorNotFoundError,
    )
  })

  it('só ADM cria usuário', async () => {
    await expect(
      sut.execute(makeUser({ perfil: 'USER' }), novo),
    ).rejects.toThrow(AdminOnlyError)
  })
})
