export interface Execucao {
  id: number
  checklistId: number
  versao: number
  inspetorResponsavel: string
  cargoCrea: string | null
  employeeNumber: string
  dataExecucao: Date
}

// One answer of the sheet
export interface CreateRespostaData {
  perguntaId: number
  resposta: string // Conforme, Não conforme or Não aplicável
  observacao: string | null
}

export interface CreateExecucaoData {
  checklistId: number
  versao: number
  inspetorResponsavel: string
  cargoCrea?: string | null
  employeeNumber: string
  respostas: CreateRespostaData[]
}

export interface ExecucoesRepository {
  // The executions of a checklist, newest first (the history)
  findMany(checklistId: number): Promise<Execucao[]>
  // The executions saved by this employee number, newest first
  findManyByEmployeeNumber(employeeNumber: string): Promise<Execucao[]>
  findById(id: number): Promise<Execucao | null>
  // Did anyone answer this version of the checklist?
  existsByVersao(checklistId: number, versao: number): Promise<boolean>
  // Saves the execution and its answers in ONE transaction: either the
  // whole sheet is saved or nothing
  create(data: CreateExecucaoData): Promise<Execucao>
}