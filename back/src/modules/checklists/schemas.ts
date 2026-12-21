import { z } from 'zod'
import { versaoResponseSchema } from '../versoes/schemas.js'

// HTTP contract of the checklists module: what the client sends and receives.
// Only routes import this file.

export const checklistResponseSchema = z
  .object({
    id: z.number().int(),
    code: z.string(),
    nome: z.string(),
    linha: z.string(),
    sectorId: z.number().int(),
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


// Limits follow the columns: Code nvarchar(20), Nome nvarchar(100),
// Linha nvarchar(100); SectorId points to checklist.Sector
export const createChecklistBodySchema = z.object({
  code: z.string().trim().min(1).max(20),
  nome: z.string().trim().min(1).max(100),
  linha: z.string().trim().min(1).max(100),
  sectorId: z.number().int().positive(),
})

// The checklist and its version 1.0, created together
export const createChecklistResponseSchema = z.object({
  checklist: checklistResponseSchema,
  versao: versaoResponseSchema,
})
