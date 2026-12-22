export interface versao {
  id: number
  checklistId: number
  codigo: number
  status: string
}

export interface CreateVersaoData {
  checklistId: number
  codigo: number
  status?: string
}

export interface VersaoRepository {
  findMany(checklistId: number): Promise<versao[]>
  findById(id: number): Promise<versao | null>
  findByCodigo(checklistId: number, codigo: number): Promise<versao | null>
  create(data: CreateVersaoData): Promise<versao>
}
