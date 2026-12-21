import { sql } from 'drizzle-orm'
import {
  bit,
  datetime2,
  int,
  mssqlSchema,
  nvarchar,
} from 'drizzle-orm/mssql-core'

// Mirror of the [core] tables: the master data shared by every company
// application (countries, plants, work centers, users). One register for all
// apps; each app says which plants and work centers it uses through
// portal.AppPlant and portal.AppWorkCenter (see portal-schema.ts).
//
// The CheckList only reads here, with ONE exception: core.[User], where the login
// inserts a person the first time they log in (never updates or deletes).
// Never export these tables from schema/index.ts:
// drizzle-kit would treat them as ours and generate SQL that creates or
// changes them. CheckList tables may still reference them (FKs) by importing them.
//
// Columns are PascalCase in the database (Id, PlantId, Active, CreatedAt).
export const coreSchema = mssqlSchema('core')

export const countries = coreSchema.table('Country', {
  id: int('Id').identity().primaryKey(),
  code: nvarchar('Code', { length: 2 }).notNull(),
  name: nvarchar('Name', { length: 100 }).notNull(),
  slug: nvarchar('Slug', { length: 100 }).notNull(),
  active: bit('Active').notNull().default(sql`1`),
  createdAt: datetime2('CreatedAt').notNull().default(sql`SYSUTCDATETIME()`),
})

export const plants = coreSchema.table('Plant', {
  id: int('Id').identity().primaryKey(),
  countryId: int('CountryId')
    .notNull()
    .references(() => countries.id),
  code: nvarchar('Code', { length: 20 }).notNull(),
  name: nvarchar('Name', { length: 100 }).notNull(),
  slug: nvarchar('Slug', { length: 50 }).notNull(),
  active: bit('Active').notNull().default(sql`1`),
  createdAt: datetime2('CreatedAt').notNull().default(sql`SYSUTCDATETIME()`),
})

// Every person who used a company app. The key is the employee number as text
// (CHECK: digits only, 1 to 6 characters). Email is optional but unique when
// present (filtered index UX_User_Email). Active = 0 blocks the login.
export const users = coreSchema.table('User', {
  employeeNumber: nvarchar('EmployeeNumber', { length: 6 }).primaryKey(),
  name: nvarchar('Name', { length: 150 }).notNull(),
  email: nvarchar('Email', { length: 256 }),
  active: bit('Active').notNull().default(sql`1`),
  createdAt: datetime2('CreatedAt').notNull().default(sql`SYSUTCDATETIME()`),
  updatedAt: datetime2('UpdatedAt'),
})

// Production lines and other work centers of a plant
export const workCenters = coreSchema.table('WorkCenter', {
  id: int('Id').identity().primaryKey(),
  plantId: int('PlantId')
    .notNull()
    .references(() => plants.id),
  name: nvarchar('Name', { length: 100 }).notNull(),
  slug: nvarchar('Slug', { length: 50 }).notNull(),
  active: bit('Active').notNull().default(sql`1`),
  createdAt: datetime2('CreatedAt').notNull().default(sql`SYSUTCDATETIME()`),
})
