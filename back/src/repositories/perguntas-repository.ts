import type { promises } from 'dns'

export interface pergunta {
  id: number
  versaoid: number
  ordem: number
  descricao: string
  obrigatorio: boolean
}

export interface createpergunta {
  versaoid: number
  ordem: number
  descricao: string
  obrigatorio: boolean
  tiporesposta: string
}

export interface perguntaRepository {
  findMany(versaoid: number): Promise<pergunta[]>
  findByid(id: number): Promise<pergunta | null>
  FindByversao(versaoid: number, id: number): Promise<pergunta | null>
  Findcreate(data: createpergunta): Promise<pergunta>
}
