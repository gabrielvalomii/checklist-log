// What the use cases know about executions (checklist.Execucao) — one
// filled-in sheet — and how one is saved with its answers. The MSSQL and
// in-memory classes implement this contract; use cases never import the
// database.

export interface Execucao {
  id: number
  checklistId: number
  versao: number
  inspetorResponsavel: string
  dataExecucao: Date
}

// One answer of the sheet
export interface CreateRespostaData {
  perguntaId: number
  resposta: string // C, NC or NA
  observacao: string | null
}

export interface CreateExecucaoData {
  checklistId: number
  versao: number
  inspetorResponsavel: string
  respostas: CreateRespostaData[]
}

export interface ExecucoesRepository {
  // The executions of a checklist, newest first (the history)
  findMany(checklistId: number): Promise<Execucao[]>
  findById(id: number): Promise<Execucao | null>
  // Did anyone answer this version of the checklist?
  existsByVersao(checklistId: number, versao: number): Promise<boolean>
  // Saves the execution and its answers in ONE transaction: either the
  // whole sheet is saved or nothing
  create(data: CreateExecucaoData): Promise<Execucao>
}
