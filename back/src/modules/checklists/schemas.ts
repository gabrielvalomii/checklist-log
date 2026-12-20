import { z } from 'zod'
import { versaoSchema } from '../versoes/schemas.js'

export const checklistSchema = z
  .object({
    id: z.number().int(),
    codigo: z.string(),
    nome: z.string(),
    setorId: z.number().int(),
  })
  .meta({ id: 'Checklist' })

export const getChecklistsResponseSchema = z.object({
  checklists: z.array(checklistSchema),
})

export const createChecklistBodySchema = z.object({
  codigo: z.string().trim().min(1).max(30),
  nome: z.string().trim().min(1).max(150),
  setorId: z.number().int().positive(),
})

// Devolve o checklist e a versão 1 criada junto
export const createChecklistResponseSchema = z.object({
  checklist: checklistSchema,
  versao: versaoSchema,
})
