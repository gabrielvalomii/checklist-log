export interface Setor {
  id: number
  nome: string
  plantId: number
}

export interface CreateSetorData {
  nome: string
  plantId: number
}

export interface SetoresRepository {
  // Ordenados por nome; com plantId, só os dessa planta
  findMany(filtro: { plantId?: number }): Promise<Setor[]>

  findById(id: number): Promise<Setor | null>

  // O setor com esse nome nessa planta, ou null
  findByNome(plantId: number, nome: string): Promise<Setor | null>

  create(data: CreateSetorData): Promise<Setor>
}
