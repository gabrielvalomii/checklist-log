import { z } from 'zod'

// HTTP contract of the execucoes module: what the client sends and receives.
// Only routes import this file.

// The three possible answers of the paper sheet
export const respostaSchema = z.enum(['Conforme', 'Não conforme', 'Não aplicável'])

export const execucaoResponseSchema = z
  .object({
    id: z.number().int(),
    checklistId: z.number().int(),
    versao: z.number().int(),
    inspetorResponsavel: z.string(),
    cargoCrea: z.string().nullable(),
    dataExecucao: z.date(),
  })
  .meta({ id: 'Execucao' })

const respostaDetalheResponseSchema = z
  .object({
    id: z.number().int(),
    perguntaId: z.number().int(),
    titulo: z.string(),
    pergunta: z.string(),
    descricao: z.string().nullable(),
    resposta: z.string(),
    observacao: z.string().nullable(),
  })
  .meta({ id: 'Resposta' })

// /checklists/:checklistId/execucoes. The URL is text: coerce turns "1" into 1
export const checklistParamsSchema = z.object({
  checklistId: z.coerce.number().int().positive(),
})

// /execucoes/:execucaoId
export const execucaoParamsSchema = z.object({
  execucaoId: z.coerce.number().int().positive(),
})

// The filled-in sheet: who inspected + one answer per question.
// Limits follow the columns: InspetorResponsavel nvarchar(100),
// CargoCrea nvarchar(100), Observacao nvarchar(300)
export const createExecucaoBodySchema = z.object({
  inspetorResponsavel: z.string().trim().min(1).max(100),
  cargoCrea: z.string().trim().max(100).nullish(), // optional
  respostas: z
    .array(
      z.object({
        perguntaId: z.number().int().positive(),
        resposta: respostaSchema,
        observacao: z.string().trim().max(300).nullish(), // optional
      }),
    )
    .min(1),
})

export const createExecucaoResponseSchema = z.object({
  execucao: execucaoResponseSchema,
})

export const getExecucoesResponseSchema = z.object({
  execucoes: z.array(execucaoResponseSchema),
})

export const getExecucaoResponseSchema = z.object({
  execucao: execucaoResponseSchema,
  respostas: z.array(respostaDetalheResponseSchema),
})