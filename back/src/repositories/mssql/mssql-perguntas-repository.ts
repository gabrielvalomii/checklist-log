import { and, asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { perguntas } from '../../db/schema/index.js'
import type {
  createpergunta,
  perguntaRepository,
} from '../perguntas-repository.js'

export class MssqlperguntasRepository implements perguntaRepository {
  constructor(private readonly db: Database) {}

  async findMany(versaoid: number) {
    return this.db
      .select({
        id: perguntas.id,
        versaoid: perguntas.versaoId,
        ordem: perguntas.ordem,
        descricao: perguntas.descricao,
        obrigatorio: perguntas.obrigatoria,
      })
      .from(perguntas)
      .where(eq(perguntas.versaoId, versaoid))
      .orderBy(asc(perguntas.ordem))
  }

  async findByid(id: number) {
    const [pergunta] = await this.db
      .select({
        id: perguntas.id,
        versaoid: perguntas.versaoId,
        ordem: perguntas.ordem,
        descricao: perguntas.descricao,
        obrigatorio: perguntas.obrigatoria,
      })
      .from(perguntas)
      .where(eq(perguntas.id, id))

    return pergunta ?? null
  }

  async FindByversao(versaoid: number, id: number) {
    const [pergunta] = await this.db
      .select({
        id: perguntas.id,
        versaoid: perguntas.versaoId,
        ordem: perguntas.ordem,
        descricao: perguntas.descricao,
        obrigatorio: perguntas.obrigatoria,
      })
      .from(perguntas)
      .where(and(eq(perguntas.id, id), eq(perguntas.versaoId, versaoid)))

    return pergunta ?? null
  }

  async Findcreate(data: createpergunta) {
    const [pergunta] = await this.db
      .insert(perguntas)
      .output({
        id: perguntas.id,
        versaoid: perguntas.versaoId,
        ordem: perguntas.ordem,
        descricao: perguntas.descricao,
        tipoResposta: perguntas.tipoResposta,
        obrigatorio: perguntas.obrigatoria,
      })
      .values({
        versaoId: data.versaoid,
        ordem: data.ordem,
        descricao: data.descricao,
        tipoResposta: data.tiporesposta,
        obrigatoria: data.obrigatorio,
      })

    if (!pergunta) throw new Error('pergunta ja dastrada')

    return pergunta
  }
}
