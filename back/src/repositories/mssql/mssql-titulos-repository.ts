import { and, asc, eq, max } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { titulos } from '../../db/schema/index.js'
import type { TitulosRepository } from '../titulos-repository.js'

export class MssqlTitulosRepository implements TitulosRepository {
  constructor(private readonly db: Database) {}

  async findUltimaVersao(checklistId: number) {
    // SELECT MAX(Versao): one row, with NULL when there is no title yet
    const [row] = await this.db
      .select({ versao: max(titulos.versao) })
      .from(titulos)
      .where(eq(titulos.checklistId, checklistId))

    return row?.versao ?? null
  }

  async findMany(checklistId: number, versao: number) {
    return this.db
      .select()
      .from(titulos)
      .where(
        and(eq(titulos.checklistId, checklistId), eq(titulos.versao, versao)),
      )
      .orderBy(asc(titulos.id))
  }
}
