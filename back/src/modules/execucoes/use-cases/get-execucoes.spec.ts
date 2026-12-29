import { beforeEach, describe, expect, it } from 'vitest'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryExecucoesRepository } from '../../../repositories/in-memory/in-memory-execucoes-repository.js'
import { GetExecucoes } from './get-execucoes.js'

let checklistsRepository: InMemoryChecklistsRepository
let execucoesRepository: InMemoryExecucoesRepository
let sut: GetExecucoes

describe('GetExecucoes', () => {
  beforeEach(async () => {
    checklistsRepository = new InMemoryChecklistsRepository()
    execucoesRepository = new InMemoryExecucoesRepository()
    await checklistsRepository.create({
      nome: 'Inspeção de EPI',
      sectorId: 1,
      tipoInspecao: 'SEMANAL',
      linha: 'ENN1 L1',
      titulos: [],
    })
    sut = new GetExecucoes(checklistsRepository, execucoesRepository)
  })

  it('returns the executions of the checklist, newest first', async () => {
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
      employeeNumber: '1002',
      ...dados,
    })
    await execucoesRepository.create({
      checklistId: 1,
      inspetorResponsavel: 'Bruno',
      employeeNumber: '1002',
      ...dados,
    })

    const { execucoes } = await sut.execute(1)

    expect(execucoes.map((e) => e.inspetorResponsavel)).toEqual([
      'Bruno',
      'Ana',
    ])
  })

  it('returns an empty list when the checklist was never answered', async () => {
    expect(await sut.execute(1)).toEqual({ execucoes: [] })
  })

  it('refuses a checklist that does not exist (404)', async () => {
    await expect(sut.execute(999)).rejects.toBeInstanceOf(
      ChecklistNotFoundError,
    )
  })
})
