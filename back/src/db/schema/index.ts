import { sql } from 'drizzle-orm'
import {
  bit,
  datetime2,
  int,
  mssqlTable,
  nvarchar,
  unique,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mssql-core'

// Tabelas do banco (modelagem-banco-checklist.md). Depois de criar ou mudar
// uma tabela: npm run db:generate e npm run db:migrate.
//
// Textos fixos (perfil, status, tipo de resposta) são varchar validados pelo
// Zod, não enum do banco: assim o schema funciona em qualquer banco.

export const plants = mssqlTable('plant', {
  id: int('id').identity().primaryKey(),
  nome: nvarchar('nome', { length: 100 }).notNull().unique('UQ_plant_nome'),
})

export const setores = mssqlTable(
  'setor',
  {
    id: int('id').identity().primaryKey(),
    nome: nvarchar('nome', { length: 100 }).notNull(),
    plantId: int('plant_id')
      .notNull()
      .references(() => plants.id),
  },
  // O mesmo nome pode existir em plantas diferentes, não na mesma
  (t) => [unique('UQ_setor_plant_nome').on(t.plantId, t.nome)],
)

export const usuarios = mssqlTable('usuario', {
  id: int('id').identity().primaryKey(),
  nome: nvarchar('nome', { length: 150 }).notNull(),
  matricula: varchar('matricula', { length: 20 })
    .notNull()
    .unique('UQ_usuario_matricula'),
  // Nunca a senha: só o hash (shared/password.ts)
  senhaHash: varchar('senha_hash', { length: 200 }).notNull(),
  perfil: varchar('perfil', { length: 10 }).$type<'ADM' | 'USER'>().notNull(),
  setorId: int('setor_id')
    .notNull()
    .references(() => setores.id),
})

export const checklists = mssqlTable('checklist', {
  id: int('id').identity().primaryKey(),
  codigo: varchar('codigo', { length: 30 })
    .notNull()
    .unique('UQ_checklist_codigo'),
  nome: nvarchar('nome', { length: 150 }).notNull(),
  setorId: int('setor_id')
    .notNull()
    .references(() => setores.id),
})

export const versoes = mssqlTable(
  'checklist_versao',
  {
    id: int('id').identity().primaryKey(),
    checklistId: int('checklist_id')
      .notNull()
      .references(() => checklists.id),
    numeroVersao: int('numero_versao').notNull(),
    status: varchar('status', { length: 20 })
      .$type<'ATIVA' | 'INATIVA'>()
      .notNull()
      .default('INATIVA'),
    criadoEm: datetime2('criado_em').notNull().default(sql`SYSUTCDATETIME()`),
  },
  (t) => [
    unique('UQ_versao_checklist_numero').on(t.checklistId, t.numeroVersao),
    // O banco garante: no máximo uma versão ATIVA por checklist
    uniqueIndex('UX_versao_ativa')
      .on(t.checklistId)
      .where(sql`[status] = 'ATIVA'`),
  ],
)

export const perguntas = mssqlTable(
  'pergunta',
  {
    id: int('id').identity().primaryKey(),
    versaoId: int('versao_id')
      .notNull()
      .references(() => versoes.id),
    ordem: int('ordem').notNull(),
    descricao: nvarchar('descricao', { length: 500 }).notNull(),
    tipoResposta: varchar('tipo_resposta', { length: 20 }).notNull(),
    obrigatoria: bit('obrigatoria').notNull().default(sql`1`),
  },
  (t) => [unique('UQ_pergunta_versao_ordem').on(t.versaoId, t.ordem)],
)

export const execucoes = mssqlTable('execucao', {
  id: int('id').identity().primaryKey(),
  usuarioId: int('usuario_id')
    .notNull()
    .references(() => usuarios.id),
  // Atalho para filtrar: também dá para chegar ao checklist pela versão
  checklistId: int('checklist_id')
    .notNull()
    .references(() => checklists.id),
  versaoId: int('versao_id')
    .notNull()
    .references(() => versoes.id),
  setorId: int('setor_id')
    .notNull()
    .references(() => setores.id),
  dataExecucao: datetime2('data_execucao')
    .notNull()
    .default(sql`SYSUTCDATETIME()`),
})

export const respostas = mssqlTable(
  'resposta',
  {
    id: int('id').identity().primaryKey(),
    execucaoId: int('execucao_id')
      .notNull()
      .references(() => execucoes.id),
    perguntaId: int('pergunta_id')
      .notNull()
      .references(() => perguntas.id),
    valor: nvarchar('valor', { length: 500 }).notNull(),
    observacao: nvarchar('observacao', { length: 1000 }),
  },
  // Uma resposta por pergunta em cada execução
  (t) => [
    unique('UQ_resposta_execucao_pergunta').on(t.execucaoId, t.perguntaId),
  ],
)
