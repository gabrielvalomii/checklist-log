import { z } from 'zod'

// HTTP contract of the versoes module: what the client sends and receives.
// Only routes import this file.

// A versão pertence a um checklist, então as rotas ficam debaixo dele:
// GET/POST /checklists/:checklistId/versoes. O id vem na URL como texto;
// z.coerce transforma "7" em 7.
export const checklistParamsSchema = z.object({
  checklistId: z.coerce.number().int().positive(),
})

// Uma versão específica: /versoes/:versaoId
export const versaoParamsSchema = z.object({
  versaoId: z.coerce.number().int().positive(),
})

export const versaoResponseSchema = z
  .object({
    id: z.number().int(),
    checklistId: z.number().int(),
    codigo: z.string(),
    //status: z.string(),
  })
  .meta({ id: 'Versao' })

export const getVersoesResponseSchema = z.object({
  versoes: z.array(versaoResponseSchema),
})

export const getVersaoResponseSchema = z.object({
  versao: versaoResponseSchema,
})

// O checklistId vem da URL, não do corpo. Limites seguem as colunas:
// versao nvarchar(20), Status nvarchar(20)
export const createVersaoBodySchema = z.object({
  codigo: z.string().trim().min(1).max(20),
  //status: z.string().trim().min(1).max(20),
})

export const createVersaoResponseSchema = z.object({
  versao: versaoResponseSchema,
})
