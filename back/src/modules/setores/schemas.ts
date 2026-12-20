import { z } from 'zod'

export const setorSchema = z
  .object({
    id: z.number().int(),
    nome: z.string(),
    plantId: z.number().int(),
  })
  .meta({ id: 'Setor' })

// Query string chega como texto: o coerce converte "2" em 2
export const getSetoresQuerySchema = z.object({
  plantId: z.coerce.number().int().positive().optional(),
})

export const getSetoresResponseSchema = z.object({
  setores: z.array(setorSchema),
})

export const createSetorBodySchema = z.object({
  nome: z.string().trim().min(1).max(100),
  plantId: z.number().int().positive(),
})

export const createSetorResponseSchema = z.object({
  setor: setorSchema,
})
