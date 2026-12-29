import { z } from 'zod'

// HTTP contract of the funcionarios module. Only routes import this file.

export const getFuncionarioLogadoResponseSchema = z.object({
  funcionario: z
    .object({
      employeeNumber: z.string(),
      nome: z.string(),
      cargo: z.string().nullable(),
    })
    .meta({ id: 'Funcionario' }),
})
