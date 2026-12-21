import { bit, int, mssqlSchema, nvarchar } from 'drizzle-orm/mssql-core'

// READ-ONLY mirror of the [portal] tables the CheckList uses: shared access control
// and the link between each app and the [core] master data. Owned by another
// project; only the columns the CheckList reads are here.
//
// Never export these tables from schema/index.ts: drizzle-kit would treat
// them as ours and generate SQL that creates or changes them.
//
// Naming: the older tables use snake_case columns (app_id), the newer ones
// PascalCase (AppId). Each column name is written as it is in the database.
export const portalSchema = mssqlSchema('portal')

export const portalApps = portalSchema.table('App', {
  appId: nvarchar('app_id', { length: 50 }).notNull(),
  isActive: bit('is_active').notNull(),
})

// Who may log in to each app, and with which role (ADMIN, USER)
export const portalAppUserRoles = portalSchema.table('AppUserRole', {
  appId: nvarchar('app_id', { length: 50 }).notNull(),
  identityKey: nvarchar('identity_key', { length: 200 }).notNull(),
  roleName: nvarchar('role_name', { length: 100 }).notNull(),
  isActive: bit('is_active').notNull(),
})

// Plants (core.Plant) each app uses
export const portalAppPlants = portalSchema.table('AppPlant', {
  appId: nvarchar('AppId', { length: 50 }).notNull(),
  plantId: int('PlantId').notNull(),
  active: bit('Active').notNull(),
})

// Work centers (core.WorkCenter) each app uses. The database only accepts a
// work center whose plant is already linked to the app (FK to AppPlant).
export const portalAppWorkCenters = portalSchema.table('AppWorkCenter', {
  appId: nvarchar('AppId', { length: 50 }).notNull(),
  plantId: int('PlantId').notNull(),
  workCenterId: int('WorkCenterId').notNull(),
  active: bit('Active').notNull(),
})
