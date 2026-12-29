import { mssqlSchema, nvarchar } from 'drizzle-orm/mssql-core'

// Company table with the employees (employee number, full name, job title).
// It is NOT ours: read only, through its own connection (FUNCIONARIOS_DB_*),
// and never in db/schema/index.ts.
//
// PROVISIONAL NAMES: the real database, schema, table and columns are not
// known yet. When they are, change only this file (and db-local/04-funcionarios.sql).
export const funcionarios = mssqlSchema('dbo').table('Funcionario', {
  employeeNumber: nvarchar('EmployeeNumber', { length: 20 }).primaryKey(),
  nome: nvarchar('NomeCompleto', { length: 150 }).notNull(),
  cargo: nvarchar('Cargo', { length: 100 }),
})
