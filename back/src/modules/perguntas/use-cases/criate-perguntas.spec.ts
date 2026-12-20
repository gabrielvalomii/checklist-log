import { beforeEach, describe, expect, it } from 'vitest'
import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { makeUser } from '../../../test/make-user.js'
import { CreatePergunta } from './criate-perguntas.js'

let perguntasRepository: InMemoryPerguntasRepository
let sut: CreatePergunta
const admin = makeUser()
const dados = {
  versaoid: 1,
  ordem: 1,
  descricao: 'Extintor no lugar?',
  obrigatorio: true,
  tiporesposta: 'OK_NOK',
}

describe('CreatePergunta', () => {
  beforeEach(() => {
    perguntasRepository = new InMemoryPerguntasRepository()
    sut = new CreatePergunta(perguntasRepository)
  })

  it('ADM cria a pergunta e recebe com o id', async () => {
    const pergunta = await sut.execute(admin, dados)

    expect(pergunta).toEqual({
      id: 1,
      versaoid: 1,
      ordem: 1,
      descricao: 'Extintor no lugar?',
      obrigatorio: true,
    })
    expect(perguntasRepository.items).toHaveLength(1)
  })

  it('USER não cria pergunta', async () => {
    await expect(
      sut.execute(makeUser({ perfil: 'USER' }), dados),
    ).rejects.toThrow(AdminOnlyError)
    expect(perguntasRepository.items).toHaveLength(0)
  })

  // Regras que o use case ainda não tem
  it.todo('versão que não existe dá 404')
  it.todo('não cria pergunta em versão ATIVA (409)')
  it.todo('não repete a ordem na mesma versão (409)')
})
