import { z } from 'zod'
import { VERSAO_STATUS } from '../../repositories/versoes-repository.js'

export const versaoSchema = z
  .object({
    id: z.number().int(),
    checklistId: z.number().int(),
    numeroVersao: z.number().int(),
    status: z.enum(VERSAO_STATUS),
    criadoEm: z.date(),
  })
  .meta({ id: 'Versao' })

// Parâmetros da URL chegam como texto: o coerce converte "3" em 3
export const checklistIdParamsSchema = z.object({
  checklistId: z.coerce.number().int().positive(),
})

export const versaoIdParamsSchema = z.object({
  versaoId: z.coerce.number().int().positive(),
})

export const getVersoesResponseSchema = z.object({
  versoes: z.array(versaoSchema),
})

export const versaoResponseSchema = z.object({
  versao: versaoSchema,
})
