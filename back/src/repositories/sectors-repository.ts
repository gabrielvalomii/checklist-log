export interface Sector {
  id: number
  plantId: number
  nome: string
}

export interface SectorsRepository {
  findManyOfApp(): Promise<Sector[]>
  findById(id: number): Promise<Sector | null>
}
