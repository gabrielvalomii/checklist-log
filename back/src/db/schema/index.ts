import { sql } from 'drizzle-orm'
import { datetime2, int, mssqlSchema, nvarchar } from 'drizzle-orm/mssql-core'
import { plants, users, workCenters } from '../core-schema.js'

// Tables OF THE CHECKLIST, in the [checklist] schema of the shared company
// database. Master data shared by every app (countries, plants, work
// centers, users) is NOT here: it lives in [core] (db/core-schema.ts,
// read-only). CheckList tables point to it with FKs, e.g.
// plantId: int('PlantId').references(() => plants.id), importing plants from
// '../core-schema.js'.
//
// The tables are created BY HAND (SQL generated with npm run db:generate,
// reviewed and run by the database owner). Same naming as [core]:
// PascalCase tables and columns (checklist.Item, Id, PlantId, Active), so
// every column name is written explicitly: int('PlantId'), bit('Active').
export const checklistSchema = mssqlSchema('checklist')

// checklist.Sector: Segurança, Qualidade, Logística... of each plant.
// Inserted by hand; the API only lists them.
export const sectors = checklistSchema.table('Sector', {
  id: int('Id').identity().primaryKey(),
  plantId: int('PlantId')
    .notNull()
    .references(() => plants.id),
  nome: nvarchar('Nome', { length: 100 }).notNull(),
})

// checklist.Checklist: the checklists that can be filled in
export const checklists = checklistSchema.table('Checklist', {
  id: int('Id').identity().primaryKey(),
  code: nvarchar('Code', { length: 20 }).notNull(),
  nome: nvarchar('Nome', { length: 100 }).notNull(),
  linha: nvarchar('Linha', { length: 100 }).notNull(),
  sectorId: int('SectorId')
    .notNull()
    .references(() => sectors.id),
})

export const versao = checklistSchema.table('Versao', {
  id: int('Id').identity().primaryKey(),
  checklistId: int('ChecklistID')
    .notNull()
    .references(() => checklists.id),
  codigo: nvarchar('versao', { length: 20 }).notNull(),
  status: nvarchar('Status', { length: 20 }).notNull().default(sql`'inactive'`),
  CreadoEm: datetime2('CreadoEm', { mode: 'date' }).notNull()
    .default(sql`SYSUTCDATETIME()`),
})

export const perguntas = checklistSchema.table('Perguntas', {
  id: int('Id').identity().primaryKey(),
  //checklistId: int('ChecklistID').notNull().references(() => checklists.id),
  versaoId: int('VersaoID')
    .notNull()
    .references(() => versao.id),
  pergunta: nvarchar('Pergunta', { length: 100 }).notNull(),
  descricao: nvarchar('Descricao', { length: 100 }),
  ordem: int('Ordem').notNull(),
})

export const execucao = checklistSchema.table('Execucao', {
  id: int('Id').identity().primaryKey(),
  //checklistId: int('ChecklistID').notNull().references(() => checklists.id),
  versaoId: int('VersaoID')
    .notNull()
    .references(() => versao.id),
  dataExecucao: datetime2('DataExecucao', { mode: 'date' })
    .notNull()
    .default(sql`SYSUTCDATETIME()`),
  userId: nvarchar('EmployeeNumber', { length: 6 })
    .notNull()
    .references(() => users.employeeNumber),
  idsetor: int('IdSetor')
    .notNull()
    .references(() => workCenters.id),
})

export const respostas = checklistSchema.table('Respostas', {
  id: int('Id').identity().primaryKey(),
  execucaoId: int('ExecucaoID')
    .notNull()
    .references(() => execucao.id),
  perguntaId: int('PerguntaID')
    .notNull()
    .references(() => perguntas.id),
  resposta: nvarchar('Resposta', { length: 100 }).notNull(),
  observacao: nvarchar('Observacao', { length: 100 }),
})

//export const plants = coreSchema.table('Plant', {
//  id: int('Id').identity().primaryKey(),
//  countryId: int('CountryId')
//    .notNull()
//    .references(() => countries.id),
//  code: nvarchar('Code', { length: 20 }).notNull(),
//  name: nvarchar('Name', { length: 100 }).notNull(),
//  slug: nvarchar('Slug', { length: 50 }).notNull(),
//  active: bit('Active').notNull().default(sql`1`),
//  createdAt: datetime2('CreatedAt').notNull().default(sql`SYSUTCDATETIME()`),
//})
