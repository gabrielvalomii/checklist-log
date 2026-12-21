import { and, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { portalApps, portalAppUserRoles } from '../../db/portal-schema.js'
import type { AccessRepository } from '../access-repository.js'

export class MssqlAccessRepository implements AccessRepository {
  constructor(
    private readonly db: Database,
    // app_id do CheckList em portal.App (PORTAL_APP_ID)
    private readonly portalAppId: string,
  ) {}

  async findActiveRoles(employeeNumber: string) {
    // Role active AND app active: turning the app off in the portal blocks
    // everyone at once
    const rows = await this.db
      .select({ roleName: portalAppUserRoles.roleName })
      .from(portalAppUserRoles)
      .innerJoin(portalApps, eq(portalApps.appId, portalAppUserRoles.appId))
      .where(
        and(
          eq(portalAppUserRoles.appId, this.portalAppId),
          eq(portalAppUserRoles.identityKey, employeeNumber),
          eq(portalAppUserRoles.isActive, true),
          eq(portalApps.isActive, true),
        ),
      )

    return rows.map((row) => row.roleName)
  }
}
