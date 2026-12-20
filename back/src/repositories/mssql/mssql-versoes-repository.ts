import { and, desc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { perguntas, versoes } from '../../db/schema/index.js'
import type { createversao, VersoesRepository } from '../versoes-repository.js'

export class MssqlVersoesRepository implements VersoesRepository {
  constructor(private readonly db: Database) {}

  // As versões de um checklist, da mais nova para a mais antiga
  async findMany(checklistId: number) {
    return this.db
      .select({
        id: versoes.id,
        checklistId: versoes.checklistId,
        numeroVersao: versoes.numeroVersao,
        status: versoes.status,
        criadoEm: versoes.criadoEm,
      })
      .from(versoes)
      .where(and(eq(versoes.checklistId, checklistId), eq(versoes.status, "ATIVA")))
      .orderBy(desc(versoes.numeroVersao))
  }

  // Uma versão pelo id, ou null se não existir
  async findById(id: number) {
    const [versao] = await this.db
      .select({
        id: versoes.id,
        checklistId: versoes.checklistId,
        numeroVersao: versoes.numeroVersao,
        status: versoes.status,
        criadoEm: versoes.criadoEm,
      })
      .from(versoes)
      .where(eq(versoes.id, id))

    return versao ?? null
  }

  // Grava a versão. Sem status, o banco usa o default INATIVA.
  // Se ela for ATIVA, a que estava ativa vira INATIVA: tudo numa transação
  async Findcreate(data: createversao) {
    return this.db.transaction(async (tx) => {
      // Primeiro inativa: o banco só aceita uma ATIVA por checklist
      if (data.status === 'ATIVA') {
        await tx
          .update(versoes)
          .set({ status: 'INATIVA' })
          .where(
            and(
              eq(versoes.checklistId, data.checklistId),
              eq(versoes.status, 'ATIVA'),
            ),
          )
      }

      const [versao] = await tx
        .insert(versoes)
        .output({
          id: versoes.id,
          checklistId: versoes.checklistId,
          numeroVersao: versoes.numeroVersao,
          status: versoes.status,
          criadoEm: versoes.criadoEm,
        })
        .values({
          checklistId: data.checklistId,
          numeroVersao: data.numeroVersao,
          status: data.status,
        })

      if (!versao)
        throw new Error('Insert em checklist_versao não devolveu a linha')

      return versao
    })
  }
}
