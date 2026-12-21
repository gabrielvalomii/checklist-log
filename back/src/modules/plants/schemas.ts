import { z } from 'zod'

// HTTP contract of the plants module: what the client sends and receives.
// Only routes import this file.

export const plantResponseSchema = z
  .object({
    id: z.number().int(),
    countryId: z.number().int(),
    code: z.string(),
    name: z.string(),
    slug: z.string(),
    active: z.boolean(),
    createdAt: z.date(),
  })
  .meta({ id: 'Plant' })

export const getPlantsResponseSchema = z.object({
  plants: z.array(plantResponseSchema),
})
