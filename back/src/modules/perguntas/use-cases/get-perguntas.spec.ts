import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { GetPerguntas } from './get-perguntas.js'

let perguntasRepository: InMemoryPerguntasRepository
let sut: GetPerguntas

const nova = (versaoid: number, ordem: number, descricao: string) => ({
  versaoid,
  ordem,
  descricao,
  obrigatorio: true,
  tiporesposta: 'OK_NOK',
})

describe('GetPerguntas', () => {
  beforeEach(async () => {
    perguntasRepository = new InMemoryPerguntasRepository()
    sut = new GetPerguntas(perguntasRepository)
    // Cadastradas fora de ordem de propósito
    await perguntasRepository.Findcreate(nova(1, 2, 'Saída livre?'))
    await perguntasRepository.Findcreate(nova(1, 1, 'Extintor no lugar?'))
    await perguntasRepository.Findcreate(nova(2, 1, 'De outra versão'))
  })

  it('traz só as perguntas da versão, na ordem', async () => {
    const { perguntas } = await sut.execute(1)

    expect(perguntas.map((p) => p.descricao)).toEqual([
      'Extintor no lugar?',
      'Saída livre?',
    ])
  })

  it('versão sem perguntas devolve lista vazia, sem erro', async () => {
    const { perguntas } = await sut.execute(99)

    expect(perguntas).toEqual([])
  })

  // Regras que o use case ainda não tem
  it.todo('versão que não existe dá 404')
  it.todo('USER de outro setor não vê as perguntas (404)')
})
