export interface Titulo {
  id: number
  checklistId: number
  nome: string
  versao: number
}

export interface TitulosRepository {
  // The highest Versao of the checklist (its active version); null if the
  // checklist has no title yet
  findUltimaVersao(checklistId: number): Promise<number | null>
  // The titles of one version of the checklist, in the order they were created
  findMany(checklistId: number, versao: number): Promise<Titulo[]>
}