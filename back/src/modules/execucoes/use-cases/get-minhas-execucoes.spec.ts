import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryExecucoesRepository } from '../../../repositories/in-memory/in-memory-execucoes-repository.js'
import { GetMinhasExecucoes } from './get-minhas-execucoes.js'

let execucoesRepository: InMemoryExecucoesRepository
let sut: GetMinhasExecucoes

describe('GetMinhasExecucoes', () => {
  beforeEach(() => {
    execucoesRepository = new InMemoryExecucoesRepository()
    sut = new GetMinhasExecucoes(execucoesRepository)
  })

  it('returns only the executions of that employee number, newest first', async () => {
    const dados = { versao: 1, respostas: [] }
    await execucoesRepository.create({
      checklistId: 1,
      inspetorResponsavel: 'Ana',
      employeeNumber: '1002',
      ...dados,
    })
    await execucoesRepository.create({
      checklistId: 2,
      inspetorResponsavel: 'Outro',
      employeeNumber: '2001',
      ...dados,
    })
    await execucoesRepository.create({
      checklistId: 2,
      inspetorResponsavel: 'Ana de novo',
      employeeNumber: '1002',
      ...dados,
    })

    const { execucoes } = await sut.execute('1002')

    expect(execucoes.map((e) => e.inspetorResponsavel)).toEqual([
      'Ana de novo',
      'Ana',
    ])
  })

  it('returns an empty list for someone with no execution', async () => {
    const { execucoes } = await sut.execute('5555')

    expect(execucoes).toEqual([])
  })
})
