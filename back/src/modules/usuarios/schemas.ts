import { z } from 'zod'
import { PERFIS } from '../../repositories/usuarios-repository.js'

// Sem senha nem hash: nunca saem da API
export const usuarioSchema = z
  .object({
    id: z.number().int(),
    nome: z.string(),
    matricula: z.string(),
    perfil: z.enum(PERFIS),
    setorId: z.number().int(),
  })
  .meta({ id: 'Usuario' })

export const getUsuariosResponseSchema = z.object({
  usuarios: z.array(usuarioSchema),
})

export const createUsuarioBodySchema = z.object({
  nome: z.string().trim().min(1).max(150),
  matricula: z.string().trim().min(1).max(20),
  senha: z.string().min(8).max(200),
  perfil: z.enum(PERFIS),
  setorId: z.number().int().positive(),
})

export const createUsuarioResponseSchema = z.object({
  usuario: usuarioSchema,
})
