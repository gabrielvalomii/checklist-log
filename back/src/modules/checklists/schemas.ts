import { z } from 'zod'

// HTTP contract of the checklists module: what the client sends and receives.
// Only routes import this file.

// The inspection types the checklist accepts
export const tipoInspecaoSchema = z.enum([
  'SEMANAL',
  'MENSAL',
  'ANUAL',
  'POS_IMPACTO',
])

export const checklistResponseSchema = z
  .object({
    id: z.number().int(),
    nome: z.string(),
    sectorId: z.number().int(),
    tipoInspecao: z.string(),
    linha: z.string(),
  })
  .meta({ id: 'Checklist' })

// GET /checklists?sectorId=1. Everything in the URL arrives as text: coerce
// turns "1" into 1
export const getChecklistsQuerySchema = z.object({
  sectorId: z.coerce.number().int().positive(),
})

export const getChecklistsResponseSchema = z.object({
  checklists: z.array(checklistResponseSchema),
})

// One question of the form. Limits follow the columns: Pergunta
// nvarchar(100), Descricao nvarchar(300). trim().min(1): no blank question
const perguntaBodySchema = z.object({
  pergunta: z.string().trim().min(1).max(100),
  descricao: z.string().trim().max(300).nullish(), // optional
})

// One title of the form, with its questions inside (at least one).
// Limit follows the column: Titulos.Nome nvarchar(150)
const tituloBodySchema = z.object({
  nome: z.string().trim().min(1).max(150),
  perguntas: z.array(perguntaBodySchema).min(1),
})

// The form: the checklist + its titles, each with its questions inside.
// min(1): no checklist without a title.
// Limits follow the columns: Nome nvarchar(100), Linha nvarchar(100);
// SectorId points to checklist.Sector
export const createChecklistBodySchema = z.object({
  nome: z.string().trim().min(1).max(100),
  sectorId: z.number().int().positive(),
  tipoInspecao: tipoInspecaoSchema,
  linha: z.string().trim().min(1).max(100),
  titulos: z.array(tituloBodySchema).min(1),
})

export const createChecklistResponseSchema = z.object({
  checklist: checklistResponseSchema,
})

// GET /checklists/:checklistId. The URL is text: coerce turns "1" into 1
export const getChecklistParamsSchema = z.object({
  checklistId: z.coerce.number().int().positive(),
})

// The checklist with its ACTIVE version, the way the screen shows it:
// titles in order, each with its questions in order
export const getChecklistResponseSchema = z.object({
  checklist: checklistResponseSchema,
  // null while the checklist has no title
  versao: z.number().int().nullable(),
  titulos: z.array(
    z.object({
      id: z.number().int(),
      nome: z.string(),
      perguntas: z.array(
        z.object({
          id: z.number().int(),
          pergunta: z.string(),
          descricao: z.string().nullable(),
        }),
      ),
    }),
  ),
})

// PUT /checklists/:checklistId ("Editar"): the same form as the create
export const updateChecklistBodySchema = createChecklistBodySchema

export const updateChecklistResponseSchema = z.object({
  checklist: checklistResponseSchema,
  // The version the form was saved in
  versao: z.number().int(),
  // true: a new version was created (the old one had answers)
  // false: the version was replaced in place (nobody had answered it)
  versaoNova: z.boolean(),
})
