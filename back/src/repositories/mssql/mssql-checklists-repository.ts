import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { checklists } from '../../db/schema/index.js'
import type {
  ChecklistsRepository,
  CreateChecklistData,
} from '../checklists-repository.js'

export class MssqlChecklistsRepository implements ChecklistsRepository {
  constructor(private readonly db: Database) {}

  async findMany(sectorId: number) {
    return this.db
      .select()
      .from(checklists)
      .where(eq(checklists.sectorId, sectorId))
      .orderBy(asc(checklists.nome))
  }

  async findByCode(code: string) {
    const [checklist] = await this.db
      .select()
      .from(checklists)
      .where(eq(checklists.code, code))

    return checklist ?? null
  }

  async findById(id: number) {
    const [checklist] = await this.db
      .select()
      .from(checklists)
      .where(eq(checklists.id, id))

    return checklist ?? null
  }

  async create(data: CreateChecklistData) {
    // SQL Server has no RETURNING: OUTPUT INSERTED.* brings back the new row
    // (with the Id the database generated)
    const [checklist] = await this.db.insert(checklists).output().values(data)
    // One row inserted = one row in OUTPUT; never empty unless the INSERT failed
    if (!checklist)
      throw new Error('INSERT into checklist.Checklist returned no row')

    return checklist
  }
}
