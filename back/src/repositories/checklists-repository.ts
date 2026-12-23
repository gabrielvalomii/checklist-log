// What the use cases know about checklists (checklist.Checklist). The MSSQL
// and in-memory classes implement this contract; use cases never import the
// database.

export interface Checklist {
  id: number
  nome: string
  sectorId: number
  tipoInspecao: string
  linha: string
}

// One title of the form, with its questions inside
export interface CreateChecklistTitulo {
  nome: string
  perguntas: { pergunta: string; descricao: string | null }[]
}

export interface CreateChecklistData {
  nome: string
  sectorId: number
  tipoInspecao: string
  linha: string
  titulos: CreateChecklistTitulo[]
}

// The edit: the checklist data + the whole form again
export interface UpdateChecklistData {
  id: number
  nome: string
  sectorId: number
  tipoInspecao: string
  linha: string
  // The version the titles and questions are saved in
  versao: number
  // true: first delete the titles and questions of this version (nobody
  // answered it, so it is replaced in place)
  substituirVersao: boolean
  titulos: CreateChecklistTitulo[]
}

export interface ChecklistsRepository {
  // The checklists of a sector, ordered by name
  findMany(sectorId: number): Promise<Checklist[]>
  findById(id: number): Promise<Checklist | null>
  // Saves the checklist, its titles (version 1) and their questions in ONE
  // transaction: either everything is saved or nothing
  create(data: CreateChecklistData): Promise<Checklist>
  // Updates the checklist and saves the form in `versao`, in ONE
  // transaction: either everything is saved or nothing
  update(data: UpdateChecklistData): Promise<Checklist>
}
