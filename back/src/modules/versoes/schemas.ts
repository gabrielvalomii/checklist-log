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
    codigo: z.number().int(),
    status: z.string(),
  })
  .meta({ id: 'Versao' })

export const getVersoesResponseSchema = z.object({
  versoes: z.array(versaoResponseSchema),
})

export const getVersaoResponseSchema = z.object({
  versao: versaoResponseSchema,
})

export const createVersaoResponseSchema = z.object({
  versao: versaoResponseSchema,
})
