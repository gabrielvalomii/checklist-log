export interface RespostaDetalhe {
  id: number
  perguntaId: number
  titulo: string
  pergunta: string
  descricao: string | null
  resposta: string // Conforme, Não conforme or Não aplicável
  observacao: string | null
}

export interface RespostasRepository {
  // The answers of an execution, in the order of titles and questions
  findMany(execucaoId: number): Promise<RespostaDetalhe[]>
}