import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { sectors } from '../../db/schema/index.js'
import type { SectorsRepository } from '../sectors-repository.js'

export class MssqlSectorsRepository implements SectorsRepository {
  constructor(private readonly db: Database) {}
  async findManyOfApp() {
    return this.db.select().from(sectors).orderBy(asc(sectors.id))
  }
  async findById(id: number) {
    const [sector] = await this.db
      .select()
      .from(sectors)
      .where(eq(sectors.id, id))

    return sector ?? null
  }
}
