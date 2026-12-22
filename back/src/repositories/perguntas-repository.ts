export interface perguntas {
  id: number
  versaoId: number
  pergunta: string
  descricao: string | null
  ordem: number
}

export interface CreatePerguntasData {
  versaoId: number
  pergunta: string
  descricao: string | null
  ordem: number
}

export interface PerguntasRepository {
  findMany(versaoId: number): Promise<perguntas[]>
  findById(id: number): Promise<perguntas | null>
  create(data: CreatePerguntasData): Promise<perguntas>
}
