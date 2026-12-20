import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { plants } from '../../db/schema/index.js'
import type { CreatePlantData, PlantsRepository } from '../plants-repository.js'

export class MssqlPlantsRepository implements PlantsRepository {
  constructor(private readonly db: Database) {}

  async findMany() {
    return this.db
      .select({ id: plants.id, nome: plants.nome })
      .from(plants)
      .orderBy(asc(plants.nome))
  }

  async findById(id: number) {
    const [plant] = await this.db
      .select({ id: plants.id, nome: plants.nome })
      .from(plants)
      .where(eq(plants.id, id))

    return plant ?? null
  }

  async findByNome(nome: string) {
    const [plant] = await this.db
      .select({ id: plants.id, nome: plants.nome })
      .from(plants)
      .where(eq(plants.nome, nome))

    return plant ?? null
  }

  async create(data: CreatePlantData) {
    // OUTPUT devolve a linha inserida (o SQL Server não tem RETURNING)
    const [plant] = await this.db
      .insert(plants)
      .output({ id: plants.id, nome: plants.nome })
      .values({ nome: data.nome })

    if (!plant) throw new Error('Insert em plant não devolveu a linha criada')

    return plant
  }
}
