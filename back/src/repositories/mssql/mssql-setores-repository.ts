import { and, asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { setores } from '../../db/schema/index.js'
import type {
  CreateSetorData,
  SetoresRepository,
} from '../setores-repository.js'

const colunas = {
  id: setores.id,
  nome: setores.nome,
  plantId: setores.plantId,
}

export class MssqlSetoresRepository implements SetoresRepository {
  constructor(private readonly db: Database) {}

  async findMany({ plantId }: { plantId?: number }) {
    return this.db
      .select(colunas)
      .from(setores)
      .where(plantId === undefined ? undefined : eq(setores.plantId, plantId))
      .orderBy(asc(setores.nome))
  }

  async findById(id: number) {
    const [setor] = await this.db
      .select(colunas)
      .from(setores)
      .where(eq(setores.id, id))

    return setor ?? null
  }

  async findByNome(plantId: number, nome: string) {
    const [setor] = await this.db
      .select(colunas)
      .from(setores)
      .where(and(eq(setores.plantId, plantId), eq(setores.nome, nome)))

    return setor ?? null
  }

  async create(data: CreateSetorData) {
    const [setor] = await this.db
      .insert(setores)
      .output(colunas)
      .values({ nome: data.nome, plantId: data.plantId })

    if (!setor) throw new Error('Insert em setor não devolveu a linha criada')

    return setor
  }
}
