import { asc, inArray } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { perguntas } from '../../db/schema/index.js'
import type { PerguntasRepository } from '../perguntas-repository.js'

export class MssqlPerguntasRepository implements PerguntasRepository {
  constructor(private readonly db: Database) {}

  async findManyByTitulos(tituloIds: number[]) {
    // WHERE TituloId IN () is invalid SQL: no title, no question
    if (tituloIds.length === 0) return []

    return this.db
      .select()
      .from(perguntas)
      .where(inArray(perguntas.tituloId, tituloIds))
      .orderBy(asc(perguntas.id))
  }
}
