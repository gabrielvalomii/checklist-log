export interface versao {
  id: number
  checklistId: number
  codigo: string
  status: string
}

export interface CreateVersaoData {
  checklistId: number
  codigo: string
  status?: string
}

export interface VersaoRepository {
  findMany(checklistId: number): Promise<versao[]>
  findById(id: number): Promise<versao | null>
  findByCodigo(checklistId: number, codigo: string): Promise<versao | null>
  create(data: CreateVersaoData): Promise<versao>
}
