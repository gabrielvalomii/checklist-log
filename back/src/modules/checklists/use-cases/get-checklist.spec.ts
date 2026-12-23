import { beforeEach, describe, expect, it } from 'vitest'
import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { InMemoryChecklistsRepository } from '../../../repositories/in-memory/in-memory-checklists-repository.js'
import { InMemoryPerguntasRepository } from '../../../repositories/in-memory/in-memory-perguntas-repository.js'
import { InMemoryTitulosRepository } from '../../../repositories/in-memory/in-memory-titulos-repository.js'
import { GetChecklist } from './get-checklist.js'

let titulosRepository: InMemoryTitulosRepository
let perguntasRepository: InMemoryPerguntasRepository
let checklistsRepository: InMemoryChecklistsRepository
let sut: GetChecklist

const dados = {
  nome: 'Inspeção de EPI',
  sectorId: 1,
  tipoInspecao: 'SEMANAL',
  linha: 'ENN1 L1',
}

describe('GetChecklist', () => {
  beforeEach(() => {
    titulosRepository = new InMemoryTitulosRepository()
    perguntasRepository = new InMemoryPerguntasRepository()
    checklistsRepository = new InMemoryChecklistsRepository(
      titulosRepository,
      perguntasRepository,
    )
    sut = new GetChecklist(
      checklistsRepository,
      titulosRepository,
      perguntasRepository,
    )
  })

  it('returns the checklist with its titles and questions', async () => {
    await checklistsRepository.create({
      ...dados,
      titulos: [
        {
          nome: 'Cabeça',
          perguntas: [
            { pergunta: 'Capacete', descricao: 'Está usando capacete' },
            { pergunta: 'Óculos', descricao: null },
          ],
        },
        { nome: 'Mãos', perguntas: [{ pergunta: 'Luvas', descricao: null }] },
      ],
    })

    const result = await sut.execute(1)

    expect(result).toEqual({
      checklist: { id: 1, ...dados },
      versao: 1,
      titulos: [
        {
          id: 1,
          nome: 'Cabeça',
          perguntas: [
            { id: 1, pergunta: 'Capacete', descricao: 'Está usando capacete' },
            { id: 2, pergunta: 'Óculos', descricao: null },
          ],
        },
        {
          id: 2,
          nome: 'Mãos',
          perguntas: [{ id: 3, pergunta: 'Luvas', descricao: null }],
        },
      ],
    })
  })

  it('returns only the active version (the highest one)', async () => {
    await checklistsRepository.create({
      ...dados,
      titulos: [
        { nome: 'Antigo', perguntas: [{ pergunta: 'A', descricao: null }] },
      ],
    })
    const novo = titulosRepository.add({
      checklistId: 1,
      nome: 'Novo',
      versao: 2,
    })
    perguntasRepository.add({
      tituloId: novo.id,
      pergunta: 'B',
      descricao: null,
    })

    const { versao, titulos } = await sut.execute(1)

    expect(versao).toBe(2)
    expect(titulos.map((t) => t.nome)).toEqual(['Novo'])
  })

  it('returns no version while the checklist has no title', async () => {
    await checklistsRepository.create({ ...dados, titulos: [] })

    const { versao, titulos } = await sut.execute(1)

    expect(versao).toBeNull()
    expect(titulos).toEqual([])
  })

  it('refuses a checklist that does not exist (404)', async () => {
    await expect(sut.execute(999)).rejects.toBeInstanceOf(
      ChecklistNotFoundError,
    )
  })
})
