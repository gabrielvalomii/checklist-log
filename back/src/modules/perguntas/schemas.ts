import { z } from 'zod'

// HTTP contract of the perguntas module: what the client sends and receives.
// Only routes import this file.

// As perguntas pertencem a uma versão, então as rotas ficam debaixo dela:
// GET/POST /versoes/:versaoId/perguntas. O id vem na URL como texto;
// z.coerce transforma "7" em 7.
export const versaoParamsSchema = z.object({
  versaoId: z.coerce.number().int().positive(),
})

export const perguntaResponseSchema = z
  .object({
    id: z.number().int(),
    versaoId: z.number().int(),
    pergunta: z.string(),
    descricao: z.string().nullable(),
    ordem: z.number().int(),
  })
  .meta({ id: 'Pergunta' })

export const getPerguntasResponseSchema = z.object({
  perguntas: z.array(perguntaResponseSchema),
})

// O versaoId vem da URL, não do corpo. Limites seguem as colunas:
// Pergunta nvarchar(100), Descricao nvarchar(100) (opcional)
export const createPerguntaBodySchema = z.object({
  pergunta: z.string().trim().min(1).max(100),
  descricao: z.string().trim().max(100).nullable().default(null),
  ordem: z.number().int().positive(),
})

export const createPerguntaResponseSchema = z.object({
  pergunta: perguntaResponseSchema,
})
