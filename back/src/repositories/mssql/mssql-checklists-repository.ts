import { and, asc, eq, inArray } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { checklists, perguntas, titulos } from '../../db/schema/index.js'
import type {
  ChecklistsRepository,
  CreateChecklistData,
  CreateChecklistTitulo,
  UpdateChecklistData,
} from '../checklists-repository.js'

// The connection inside a transaction (the `tx` of db.transaction)
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

export class MssqlChecklistsRepository implements ChecklistsRepository {
  constructor(private readonly db: Database) {}

  async findMany(sectorId: number) {
    return this.db
      .select()
      .from(checklists)
      .where(eq(checklists.sectorId, sectorId))
      .orderBy(asc(checklists.nome))
  }

  async findById(id: number) {
    const [checklist] = await this.db
      .select()
      .from(checklists)
      .where(eq(checklists.id, id))

    return checklist ?? null
  }

  async create({ titulos: listaTitulos, ...data }: CreateChecklistData) {
    // tx = the same connection inside BEGIN TRANSACTION. If anything throws,
    // Drizzle runs ROLLBACK and nothing of this checklist stays saved
    return this.db.transaction(async (tx) => {
      // 1. The checklist. SQL Server has no RETURNING: OUTPUT INSERTED.*
      // brings back the new row, with the Id the titles need
      const [checklist] = await tx.insert(checklists).output().values(data)
      if (!checklist)
        throw new Error('INSERT into checklist.Checklist returned no row')

      // 2. The titles and their questions, version 1
      await this.gravarTitulos(tx, checklist.id, 1, listaTitulos)

      return checklist
    })
  }

  async update({
    id,
    versao,
    substituirVersao,
    titulos: listaTitulos,
    ...data
  }: UpdateChecklistData) {
    return this.db.transaction(async (tx) => {
      // 1. The checklist data (nome, setor, tipo de inspeção, linha)
      await tx.update(checklists).set(data).where(eq(checklists.id, id))

      // 2. Nobody answered this version: delete it to save the new form in
      // its place. Questions first: they point to the titles (FK)
      if (substituirVersao) {
        const antigos = await tx
          .select({ id: titulos.id })
          .from(titulos)
          .where(and(eq(titulos.checklistId, id), eq(titulos.versao, versao)))
        const ids = antigos.map((t) => t.id)

        // WHERE ... IN () is invalid SQL, hence the if
        if (ids.length > 0) {
          await tx.delete(perguntas).where(inArray(perguntas.tituloId, ids))
          await tx.delete(titulos).where(inArray(titulos.id, ids))
        }
      }

      // 3. The titles and questions of the form, in this version
      await this.gravarTitulos(tx, id, versao, listaTitulos)

      const [checklist] = await tx
        .select()
        .from(checklists)
        .where(eq(checklists.id, id))
      if (!checklist) throw new Error('checklist.Checklist row not found')

      return checklist
    })
  }

  // Saves the titles of the form and the questions of each one. Used by
  // create and update, always inside their transaction (tx)
  private async gravarTitulos(
    tx: Transaction,
    checklistId: number,
    versao: number,
    listaTitulos: CreateChecklistTitulo[],
  ) {
    // Each title, one at a time: its questions need ITS Id
    for (const t of listaTitulos) {
      const [titulo] = await tx
        .insert(titulos)
        .output()
        .values({ checklistId, nome: t.nome, versao })
      if (!titulo)
        throw new Error('INSERT into checklist.Titulos returned no row')

      // The questions of this title, all in one INSERT
      // (an INSERT with no row is invalid SQL, hence the if)
      if (t.perguntas.length > 0) {
        await tx
          .insert(perguntas)
          .values(t.perguntas.map((p) => ({ ...p, tituloId: titulo.id })))
      }
    }
  }
}
