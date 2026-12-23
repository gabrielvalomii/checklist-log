import type { RespostasRepository } from '../respostas-repository.js'
import { InMemoryPerguntasRepository } from './in-memory-perguntas-repository.js'
import { InMemoryTitulosRepository } from './in-memory-titulos-repository.js'

// One row of checklist.Respostas
export interface RespostaRow {
  id: number
  execucaoId: number
  perguntaId: number
  resposta: string
  observacao: string | null
}

// Fake repository for unit tests: checklist.Respostas in an array. It reads
// the titles and questions to do the same "JOIN" as the MSSQL version.
export class InMemoryRespostasRepository implements RespostasRepository {
  public items: RespostaRow[] = []

  constructor(
    private readonly titulosRepository = new InMemoryTitulosRepository(),
    private readonly perguntasRepository = new InMemoryPerguntasRepository(),
  ) {}

  async findMany(execucaoId: number) {
    return this.items
      .filter((r) => r.execucaoId === execucaoId)
      .map((r) => {
        const pergunta = this.perguntasRepository.items.find(
          (p) => p.id === r.perguntaId,
        )
        const titulo = this.titulosRepository.items.find(
          (t) => t.id === pergunta?.tituloId,
        )
        return {
          id: r.id,
          perguntaId: r.perguntaId,
          titulo: titulo?.nome ?? '',
          pergunta: pergunta?.pergunta ?? '',
          descricao: pergunta?.descricao ?? null,
          resposta: r.resposta,
          observacao: r.observacao,
        }
      })
  }
}
