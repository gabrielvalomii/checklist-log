import { and, asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { versao } from '../../db/schema/index.js'
import type {
  CreateVersaoData,
  VersaoRepository,
} from '../versao-repository.js'

export class MssqlVersaoRepository implements VersaoRepository {
  constructor(private readonly db: Database) {}
  async findMany(checklistId: number) {
    return this.db.select().from(versao).where(eq(versao.checklistId, checklistId)).orderBy(asc(versao.codigo))
  }

  async findById(id: number) {
    const [Versao] = await this.db
      .select()
      .from(versao)
      .where(eq(versao.id, id))

    return Versao ?? null
  }
  async findByCodigo(checklistId: number, codigo: number) {
    const [Versao] = await this.db
      .select()
      .from(versao)
      .where(
        and(eq(versao.checklistId, checklistId), eq(versao.codigo, codigo)),
      )

    return Versao ?? null
  }

  async create(data: CreateVersaoData) {
    return this.db.transaction(async (tx) => {
      if (data.status === 'active') {
        await tx
          .update(versao)
          .set({ status: 'inactive' })
          .where(and(eq(versao.checklistId, data.checklistId), eq(versao.status, 'active')))
      }
      const [Versao] = await tx.insert(versao)
      .output(
          {
          id: versao.id,
          checklistId: versao.checklistId,
          codigo: versao.codigo,
          status: versao.status,
          criadoEm: versao.CreadoEm,
        }
      ).values(
        {
          checklistId: data.checklistId,
          codigo: data.codigo,
          status: data.status,
        }
      )
      if (!Versao) throw new Error('INSERT into checklist.Versao returned no row')
        
      return Versao
    })
  }
}
