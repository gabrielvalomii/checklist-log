import { z } from 'zod'

// HTTP contract of the sectors module: what the client receives.
// Only routes import this file.

export const sectorResponseSchema = z
  .object({
    id: z.number().int(),
    plantId: z.number().int(),
    nome: z.string(),
  })
  .meta({ id: 'Sector' })

export const getSectorsResponseSchema = z.object({
  sectors: z.array(sectorResponseSchema),
})
