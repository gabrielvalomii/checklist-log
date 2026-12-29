import { and, count, desc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { execucoes, respostas } from '../../db/schema/index.js'
import type {
  CreateExecucaoData,
  ExecucoesRepository,
} from '../execucoes-repository.js'

export class MssqlExecucoesRepository implements ExecucoesRepository {
  constructor(private readonly db: Database) {}

  async findMany(checklistId: number) {
    return this.db
      .select()
      .from(execucoes)
      .where(eq(execucoes.checklistId, checklistId))
      .orderBy(desc(execucoes.dataExecucao), desc(execucoes.id))
  }

  async findManyByEmployeeNumber(employeeNumber: string) {
    return this.db
      .select()
      .from(execucoes)
      .where(eq(execucoes.employeeNumber, employeeNumber))
      .orderBy(desc(execucoes.dataExecucao), desc(execucoes.id))
  }

  async findById(id: number) {
    const [execucao] = await this.db
      .select()
      .from(execucoes)
      .where(eq(execucoes.id, id))

    return execucao ?? null
  }

  async existsByVersao(checklistId: number, versao: number) {
    // SELECT COUNT(*): how many sheets answered this version
    const [row] = await this.db
      .select({ total: count() })
      .from(execucoes)
      .where(
        and(
          eq(execucoes.checklistId, checklistId),
          eq(execucoes.versao, versao),
        ),
      )

    return (row?.total ?? 0) > 0
  }

  async create({ respostas: lista, ...data }: CreateExecucaoData) {
    // tx = the same connection inside BEGIN TRANSACTION. If anything throws,
    // Drizzle runs ROLLBACK and nothing of this sheet stays saved
    return this.db.transaction(async (tx) => {
      // 1. The execution. OUTPUT INSERTED.* brings back the new row, with
      // the Id the answers need
      const [execucao] = await tx.insert(execucoes).output().values(data)
      if (!execucao)
        throw new Error('INSERT into checklist.Execucao returned no row')

      // 2. All the answers, in one INSERT, pointing to this execution
      // (an INSERT with no row is invalid SQL, hence the if)
      if (lista.length > 0) {
        await tx
          .insert(respostas)
          .values(lista.map((r) => ({ ...r, execucaoId: execucao.id })))
      }

      return execucao
    })
  }
}