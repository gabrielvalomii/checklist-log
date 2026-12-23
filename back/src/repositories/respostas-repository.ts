// What the use cases know about answers (checklist.Respostas). The MSSQL and
// in-memory classes implement this contract; use cases never import the
// database. Answers are saved by ExecucoesRepository.create, together with
// their execution.

// One answer as the history shows it: with the title and the text of the
// question that was answered (from that version, never changed)
export interface RespostaDetalhe {
  id: number
  perguntaId: number
  titulo: string
  pergunta: string
  descricao: string | null
  resposta: string // C, NC or NA
  observacao: string | null
}

export interface RespostasRepository {
  // The answers of an execution, in the order of titles and questions
  findMany(execucaoId: number): Promise<RespostaDetalhe[]>
}
