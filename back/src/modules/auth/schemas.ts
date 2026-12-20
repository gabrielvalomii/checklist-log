import { z } from 'zod'
import { PERFIS } from '../../repositories/usuarios-repository.js'

export const sessionUserSchema = z
  .object({
    id: z.number().int(),
    nome: z.string(),
    matricula: z.string(),
    perfil: z.enum(PERFIS),
    setorId: z.number().int(),
  })
  .meta({ id: 'SessionUser' })

export const loginBodySchema = z.object({
  matricula: z.string().trim().min(1).max(20),
  senha: z.string().min(1).max(200),
})

export const sessionResponseSchema = z.object({
  user: sessionUserSchema,
})
