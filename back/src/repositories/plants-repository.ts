// Contrato que os use cases conhecem. Quem implementa: mssql/ (banco real) e
// in-memory/ (testes).

export interface Plant {
  id: number
  nome: string
}

// O que é preciso para criar: o id quem gera é o banco
export interface CreatePlantData {
  nome: string
}

export interface PlantsRepository {
  // Todas as plantas, ordenadas por nome
  findMany(): Promise<Plant[]>

  // A planta com esse id, ou null se não existir
  findById(id: number): Promise<Plant | null>

  // A planta com esse nome, ou null se não existir
  findByNome(nome: string): Promise<Plant | null>

  // Grava a planta e devolve a linha criada, já com o id
  create(data: CreatePlantData): Promise<Plant>
}
