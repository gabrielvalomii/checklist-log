import { sql } from 'drizzle-orm'
import {
  check,
  datetime2,
  int,
  mssqlSchema,
  nvarchar,
} from 'drizzle-orm/mssql-core'
import { plants } from '../core-schema.js'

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
  nome: nvarchar('Nome', { length: 100 }).notNull(),
  linha: nvarchar('Linha', { length: 100 }).notNull(),
  sectorId: int('SectorId').notNull().references(() => sectors.id),
  tipoInspecao: nvarchar('TipoInspecao', { length: 20 }).notNull(),
}, (table) => [
  // Same options as tipoInspecaoSchema (modules/checklists/schemas.ts):
  // changing one means changing the other
  check(
    'CK_Checklist_TipoInspecao',
    sql`${table.tipoInspecao} IN ('SEMANAL', 'MENSAL', 'ANUAL', 'POS_IMPACTO')`,
  ),
])

export const titulos = checklistSchema.table('Titulos', {
  id: int('Id').identity().primaryKey(),
  checklistId: int('ChecklistId')
    .notNull()
    .references(() => checklists.id),
  nome: nvarchar('Nome', { length: 150 }).notNull(),
  versao: int('Versao').notNull(),
})

export const perguntas = checklistSchema.table('Perguntas', {
  id: int('Id').identity().primaryKey(),
  //checklistId: int('ChecklistID').notNull().references(() => checklists.id),
  tituloId: int('TituloId')
    .notNull()
    .references(() => titulos.id),
  pergunta: nvarchar('Pergunta', { length: 100 }).notNull(),
  descricao: nvarchar('Descricao', { length: 300 }), // optional (NULL)
})

export const execucoes = checklistSchema.table('Execucao', {
  id: int('Id').identity().primaryKey(),
  checklistId: int('ChecklistId')
    .notNull()
    .references(() => checklists.id),
  versao: int('Versao').notNull(),
  // Name and job title of who saved it, copied from the company employees
  // table at that moment (the history keeps them even if they change later)
  inspetorResponsavel: nvarchar('InspetorResponsavel', {
    length: 100,
  }).notNull(),
  // Job title, optional (NULL)
  cargoCrea: nvarchar('CargoCrea', { length: 100 }),
  // Employee number of who was logged in when saving (from the session,
  // never from the body): the "my executions" history filters by it
  employeeNumber: nvarchar('EmployeeNumber', { length: 6 }).notNull(),
  dataExecucao: datetime2('DataExecucao')
    .notNull()
    .default(sql`SYSUTCDATETIME()`),
})

export const respostas = checklistSchema.table('Respostas', {
  id: int('Id').identity().primaryKey(),
  execucaoId: int('ExecucaoId')
    .notNull()
    .references(() => execucoes.id),
  perguntaId: int('PerguntaId')
    .notNull()
    .references(() => perguntas.id),
  // Conforme, Não conforme or Não aplicável
  resposta: nvarchar('Resposta', { length: 20 }).notNull(),
  observacao: nvarchar('Observacao', { length: 300 }), // optional (NULL)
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
