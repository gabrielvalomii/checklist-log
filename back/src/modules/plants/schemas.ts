import { z } from 'zod'

// Contrato HTTP do módulo: o que o cliente envia e recebe

export const plantResponseSchema = z
  .object({
    id: z.number().int(),
    nome: z.string(),
  })
  .meta({ id: 'Plant' })

// O limite é o mesmo da coluna: nvarchar(100)
export const createPlantBodySchema = z.object({
  nome: z.string().trim().min(1).max(100),
})

export const createPlantResponseSchema = z.object({
  plant: plantResponseSchema,
})

export const getPlantsResponseSchema = z.object({
  plants: z.array(plantResponseSchema),
})
