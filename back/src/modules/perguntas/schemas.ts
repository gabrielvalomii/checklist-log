import { z } from 'zod'

// Formato da pergunta que SAI da API: os mesmos campos da interface `pergunta`
export const perguntaSchema = z
  .object({
    id: z.number().int(),
    versaoid: z.number().int(),
    ordem: z.number().int(),
    descricao: z.string(),
    obrigatorio: z.boolean(),
  })
  .meta({ id: 'Pergunta' })

// A versão vem na URL (/versoes/3/perguntas), não no body.
// Parâmetro de URL chega como texto: o coerce converte "3" em 3
export const versaoIdParamsSchema = z.object({
  versaoId: z.coerce.number().int().positive(),
})

export const getPerguntasResponseSchema = z.object({
  perguntas: z.array(perguntaSchema),
})

// O que ENTRA no body para criar uma pergunta
export const createPerguntaBodySchema = z.object({
  ordem: z.number().int().positive(),
  descricao: z.string().trim().min(1).max(500),
  tiporesposta: z.string().trim().min(1).max(20),
  // Se não mandar, a pergunta é obrigatória
  obrigatorio: z.boolean().default(true),
})

export const createPerguntaResponseSchema = z.object({
  pergunta: perguntaSchema,
})
