import { sql } from 'drizzle-orm'
import { datetime2, int, mssqlSchema, nvarchar } from 'drizzle-orm/mssql-core'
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
  sectorId: int('SectorId')
    .notNull()
    .references(() => sectors.id),
  // SEMANAL, MENSAL, ANUAL or POS_IMPACTO (the API only accepts these)
  tipoInspecao: nvarchar('TipoInspecao', { length: 20 }).notNull(),
  linha: nvarchar('Linha', { length: 100 }).notNull(),
})

// checklist.Titulos: the titles of each checklist ("Cabeça", "Mãos"...).
// Versao: when the checklist is edited, a new set of titles is created with
// Versao + 1. The active version is the highest one.
export const titulos = checklistSchema.table('Titulos', {
  id: int('Id').identity().primaryKey(),
  checklistId: int('ChecklistId')
    .notNull()
    .references(() => checklists.id),
  nome: nvarchar('Nome', { length: 150 }).notNull(),
  versao: int('Versao').notNull(),
})

// checklist.Perguntas: the questions of each title
export const perguntas = checklistSchema.table('Perguntas', {
  id: int('Id').identity().primaryKey(),
  tituloId: int('TituloId')
    .notNull()
    .references(() => titulos.id),
  pergunta: nvarchar('Pergunta', { length: 100 }).notNull(),
  descricao: nvarchar('Descricao', { length: 300 }), // optional (NULL)
})

// checklist.Execucao: one filled-in sheet of a checklist. Versao: the version
// that was answered, so the history always shows the exact questions
export const execucoes = checklistSchema.table('Execucao', {
  id: int('Id').identity().primaryKey(),
  checklistId: int('ChecklistId')
    .notNull()
    .references(() => checklists.id),
  versao: int('Versao').notNull(),
  // Typed on the tablet: the app may be shared, so it is not the login
  inspetorResponsavel: nvarchar('InspetorResponsavel', {
    length: 100,
  }).notNull(),
  dataExecucao: datetime2('DataExecucao')
    .notNull()
    .default(sql`SYSUTCDATETIME()`),
})

// checklist.Respostas: the answer to each question of a sheet
export const respostas = checklistSchema.table('Respostas', {
  id: int('Id').identity().primaryKey(),
  execucaoId: int('ExecucaoId')
    .notNull()
    .references(() => execucoes.id),
  perguntaId: int('PerguntaId')
    .notNull()
    .references(() => perguntas.id),
  // C (conforme), NC (não conforme) or NA (não se aplica)
  resposta: nvarchar('Resposta', { length: 2 }).notNull(),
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
