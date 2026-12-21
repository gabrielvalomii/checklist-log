import { and, asc, eq } from 'drizzle-orm'
import { plants } from '../../db/core-schema.js'
import type { Database } from '../../db/index.js'
import { portalAppPlants } from '../../db/portal-schema.js'
import type { PlantsRepository } from '../plants-repository.js'

export class MssqlPlantsRepository implements PlantsRepository {
  constructor(
    private readonly db: Database,
    // app_id do CheckList em portal.App (PORTAL_APP_ID)
    private readonly appId: string,
  ) {}

  async findManyOfApp() {
    // core.Plant JOIN portal.AppPlant: the plant and its link to the CheckList
    // both active
    return this.db
      .select({
        id: plants.id,
        countryId: plants.countryId,
        code: plants.code,
        name: plants.name,
        slug: plants.slug,
        active: plants.active,
        createdAt: plants.createdAt,
      })
      .from(plants)
      .innerJoin(portalAppPlants, eq(portalAppPlants.plantId, plants.id))
      .where(
        and(
          eq(portalAppPlants.appId, this.appId),
          eq(portalAppPlants.active, true),
          eq(plants.active, true),
        ),
      )
      .orderBy(asc(plants.name))
  }
}
