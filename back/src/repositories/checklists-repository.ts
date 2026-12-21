// What the use cases know about checklists (checklist.Checklist). The MSSQL
// and in-memory classes implement this contract; use cases never import the
// database.

export interface Checklist {
  id: number
  code: string
  nome: string
  linha: string
  sectorId: number
}

export interface CreateChecklistData {
  code: string
  nome: string
  linha: string
  sectorId: number
}

export interface ChecklistsRepository {
  // All checklists, ordered by name
  findMany(sectorId: number): Promise<Checklist[]>
  findByCode(code: string): Promise<Checklist | null>
  findById(id: number): Promise<Checklist | null>
  create(data: CreateChecklistData): Promise<Checklist>
}
