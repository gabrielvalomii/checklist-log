import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { usuarios } from '../../db/schema/index.js'
import type {
  CreateUsuarioData,
  UsuariosRepository,
} from '../usuarios-repository.js'

// Sem senha_hash: ela só sai do banco no findByMatricula (login)
const colunas = {
  id: usuarios.id,
  nome: usuarios.nome,
  matricula: usuarios.matricula,
  perfil: usuarios.perfil,
  setorId: usuarios.setorId,
}

export class MssqlUsuariosRepository implements UsuariosRepository {
  constructor(private readonly db: Database) {}

  async findMany() {
    return this.db.select(colunas).from(usuarios).orderBy(asc(usuarios.nome))
  }

  async findById(id: number) {
    const [usuario] = await this.db
      .select(colunas)
      .from(usuarios)
      .where(eq(usuarios.id, id))

    return usuario ?? null
  }

  async findByMatricula(matricula: string) {
    const [usuario] = await this.db
      .select({ ...colunas, senhaHash: usuarios.senhaHash })
      .from(usuarios)
      .where(eq(usuarios.matricula, matricula))

    return usuario ?? null
  }

  async create(data: CreateUsuarioData) {
    const [usuario] = await this.db
      .insert(usuarios)
      .output(colunas)
      .values(data)

    if (!usuario)
      throw new Error('Insert em usuario não devolveu a linha criada')

    return usuario
  }
}
