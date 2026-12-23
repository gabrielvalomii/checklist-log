import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { perguntas, respostas, titulos } from '../../db/schema/index.js'
import type { RespostasRepository } from '../respostas-repository.js'

export class MssqlRespostasRepository implements RespostasRepository {
  constructor(private readonly db: Database) {}

  async findMany(execucaoId: number) {
    // Respostas JOIN Perguntas JOIN Titulos: each answer comes with the
    // title and the text of the question it answered
    return this.db
      .select({
        id: respostas.id,
        perguntaId: respostas.perguntaId,
        titulo: titulos.nome,
        pergunta: perguntas.pergunta,
        descricao: perguntas.descricao,
        resposta: respostas.resposta,
        observacao: respostas.observacao,
      })
      .from(respostas)
      .innerJoin(perguntas, eq(perguntas.id, respostas.perguntaId))
      .innerJoin(titulos, eq(titulos.id, perguntas.tituloId))
      .where(eq(respostas.execucaoId, execucaoId))
      .orderBy(asc(titulos.id), asc(perguntas.id))
  }
}
