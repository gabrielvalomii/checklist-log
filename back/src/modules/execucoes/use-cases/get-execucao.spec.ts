import { beforeEach, describe, expect, it } from 'vitest'
import { ExecucaoNotFoundError } from '../../../_errors/execucao-errors/execucao-not-found-error.js'
import { InMemoryExecucoesRepository } from '../../../repositories/in-memory/in-memory-execucoes-repository.js'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { InMemoryRespostasRepository } from '../../../repositories/in-memory/in-memory-respostas-repository.js'
import { InMemoryTitulosRepository } from '../../../repositories/in-memory/in-memory-titulos-repository.js'
import { GetExecucao } from './get-execucao.js'

let titulosRepository: InMemoryTitulosRepository
let perguntasRepository: InMemoryPerguntasRepository
let respostasRepository: InMemoryRespostasRepository
let execucoesRepository: InMemoryExecucoesRepository
let sut: GetExecucao

describe('GetExecucao', () => {
  beforeEach(async () => {
    titulosRepository = new InMemoryTitulosRepository()
    perguntasRepository = new InMemoryPerguntasRepository()
    respostasRepository = new InMemoryRespostasRepository(
      titulosRepository,
      perguntasRepository,
    )
    execucoesRepository = new InMemoryExecucoesRepository(respostasRepository)
    titulosRepository.add({
      checklistId: 1,
      nome: 'Cabeça',
      versao: 1,
    })
    perguntasRepository.add({
      tituloId: 1,
      pergunta: 'Capacete',
      descricao: 'Está usando capacete',
    })
    sut = new GetExecucao(execucoesRepository, respostasRepository)
  })

  it('returns the execution with each answer, its title and question', async () => {
    await execucoesRepository.create({
      checklistId: 1,
      versao: 1,
      inspetorResponsavel: 'João',
      employeeNumber: '1002',
      respostas: [{ perguntaId: 1, resposta: 'Não conforme', observacao: 'Trincado' }],
    })

    const { execucao, respostas } = await sut.execute(1)

    expect(execucao.inspetorResponsavel).toBe('João')
    expect(respostas).toEqual([
      {
        id: 1,
        perguntaId: 1,
        titulo: 'Cabeça',
        pergunta: 'Capacete',
        descricao: 'Está usando capacete',
        resposta: 'Não conforme',
        observacao: 'Trincado',
      },
    ])
  })

  it('refuses an execution that does not exist (404)', async () => {
    await expect(sut.execute(999)).rejects.toBeInstanceOf(ExecucaoNotFoundError)
  })
})
