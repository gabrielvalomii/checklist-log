import { beforeEach, describe, expect, it } from 'vitest'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { ChecklistSemPerguntasError } from '../../../_errors/execucao-errors/checklist-sem-perguntas-error.js'
import { RespostasInvalidasError } from '../../../_errors/execucao-errors/respostas-invalidas-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryExecucoesRepository } from '../../../repositories/in-memory/in-memory-execucoes-repository.js'
import { InMemoryFuncionariosRepository } from '../../../repositories/in-memory/in-memory-funcionarios-repository.js'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { InMemoryRespostasRepository } from '../../../repositories/in-memory/in-memory-respostas-repository.js'
import { InMemoryTitulosRepository } from '../../../repositories/in-memory/in-memory-titulos-repository.js'
import { CreateExecucao } from './create-execucao.js'

let titulosRepository: InMemoryTitulosRepository
let perguntasRepository: InMemoryPerguntasRepository
let checklistsRepository: InMemoryChecklistsRepository
let respostasRepository: InMemoryRespostasRepository
let execucoesRepository: InMemoryExecucoesRepository
let funcionariosRepository: InMemoryFuncionariosRepository
let sut: CreateExecucao

// Checklist 1, version 1: Cabeça (perguntas 1 and 2) and Mãos (pergunta 3)
const todas = [
  { perguntaId: 1, resposta: 'Conforme' },
  { perguntaId: 2, resposta: 'Não conforme', observacao: 'Óculos riscado' },
  { perguntaId: 3, resposta: 'Não aplicável', observacao: '' },
]

describe('CreateExecucao', () => {
  beforeEach(async () => {
    titulosRepository = new InMemoryTitulosRepository()
    perguntasRepository = new InMemoryPerguntasRepository()
    checklistsRepository = new InMemoryChecklistsRepository(
      titulosRepository,
      perguntasRepository,
    )
    respostasRepository = new InMemoryRespostasRepository(
      titulosRepository,
      perguntasRepository,
    )
    execucoesRepository = new InMemoryExecucoesRepository(respostasRepository)
    funcionariosRepository = new InMemoryFuncionariosRepository()
    funcionariosRepository.items.push({
      employeeNumber: '1002',
      nome: 'Bruno Henrique Costa',
      cargo: 'Técnico de Segurança',
    })
    await checklistsRepository.create({
      nome: 'Inspeção de EPI',
      sectorId: 1,
      tipoInspecao: 'SEMANAL',
      linha: 'ENN1 L1',
      titulos: [
        {
          nome: 'Cabeça',
          perguntas: [
            { pergunta: 'Capacete', descricao: null },
            { pergunta: 'Óculos', descricao: null },
          ],
        },
        { nome: 'Mãos', perguntas: [{ pergunta: 'Luvas', descricao: null }] },
      ],
    })
    sut = new CreateExecucao(
      checklistsRepository,
      titulosRepository,
      perguntasRepository,
      execucoesRepository,
      funcionariosRepository,
    )
  })

  it('saves the execution with the active version and all the answers', async () => {
    const { execucao } = await sut.execute({
      checklistId: 1,
      employeeNumber: '1002',
      nomeLogin: 'Nome do login',
      respostas: todas,
    })

    expect(execucao).toMatchObject({
      id: 1,
      checklistId: 1,
      versao: 1,
      employeeNumber: '1002',
      // From the employees table, not from the login
      inspetorResponsavel: 'Bruno Henrique Costa',
      cargoCrea: 'Técnico de Segurança',
    })
    // Empty or missing observation = null
    expect(respostasRepository.items).toEqual([
      { id: 1, execucaoId: 1, perguntaId: 1, resposta: 'Conforme', observacao: null },
      {
        id: 2,
        execucaoId: 1,
        perguntaId: 2,
        resposta: 'Não conforme',
        observacao: 'Óculos riscado',
      },
      { id: 3, execucaoId: 1, perguntaId: 3, resposta: 'Não aplicável', observacao: null },
    ])
  })

  it('uses the login name and no job title for someone missing from the employees table', async () => {
    const { execucao } = await sut.execute({
      checklistId: 1,
      employeeNumber: '5555',
      nomeLogin: 'Usuário Dev 5555',
      respostas: todas,
    })

    expect(execucao.inspetorResponsavel).toBe('Usuário Dev 5555')
    expect(execucao.cargoCrea).toBeNull()
  })

  it('answers the active version (the highest one)', async () => {
    // Version 2 with one new question (id 4)
    const titulo = titulosRepository.add({
      checklistId: 1,
      nome: 'Cabeça',
      versao: 2,
    })
    perguntasRepository.add({
      tituloId: titulo.id,
      pergunta: 'Capacete',
      descricao: null,
    })

    const { execucao } = await sut.execute({
      checklistId: 1,
      employeeNumber: '1002',
      nomeLogin: 'Nome do login',
      respostas: [{ perguntaId: 4, resposta: 'Conforme' }],
    })

    expect(execucao.versao).toBe(2)
  })

  it.each([
    ['a missing question', todas.slice(0, 2)],
    ['a repeated question', [...todas.slice(0, 2), ...todas.slice(0, 1)]],
    [
      'a question of another version',
      [...todas.slice(0, 2), { perguntaId: 99, resposta: 'Conforme' }],
    ],
  ])('refuses %s (400)', async (_, respostas) => {
    await expect(
      sut.execute({ checklistId: 1, employeeNumber: '1002', nomeLogin: 'Nome do login', respostas }),
    ).rejects.toBeInstanceOf(RespostasInvalidasError)
    expect(execucoesRepository.items).toHaveLength(0)
  })

  it('refuses a checklist without questions (409)', async () => {
    await checklistsRepository.create({
      nome: 'Vazio',
      sectorId: 1,
      tipoInspecao: 'ANUAL',
      linha: 'L1',
      titulos: [],
    })

    await expect(
      sut.execute({
        checklistId: 2,
        employeeNumber: '1002',
        nomeLogin: 'Nome do login',
        respostas: todas,
      }),
    ).rejects.toBeInstanceOf(ChecklistSemPerguntasError)
  })

  it('refuses a checklist that does not exist (404)', async () => {
    await expect(
      sut.execute({
        checklistId: 999,
        employeeNumber: '1002',
        nomeLogin: 'Nome do login',
        respostas: todas,
      }),
    ).rejects.toBeInstanceOf(ChecklistNotFoundError)
  })
})
