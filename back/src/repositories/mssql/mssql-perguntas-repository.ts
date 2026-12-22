import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { perguntas } from '../../db/schema/index.js'
import type {
  CreatePerguntasData,
  PerguntasRepository,
} from '../perguntas-repository.js'

export class MssqlPerguntasRepository implements PerguntasRepository {
  constructor(private readonly db: Database) {}

  async findMany(versaoId: number) {
    return this.db.select().from(perguntas).where(eq(perguntas.versaoId, versaoId)).orderBy(asc(perguntas.ordem))
  }

  async findById(id: number) {
    const [pergunta] = await this.db
      .select()
      .from(perguntas)
      .where(eq(perguntas.id, id))

    return pergunta ?? null
  }

  async create(data: CreatePerguntasData) {
    const [pergunta] = await this.db.insert(perguntas).output().values(data)

    if (!pergunta) {
      throw new Error('Failed to create Pergunta')
    }
    return pergunta
  }
}
