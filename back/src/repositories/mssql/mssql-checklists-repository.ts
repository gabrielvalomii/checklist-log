import { asc, eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { checklists } from '../../db/schema/index.js'
import type {
  ChecklistsRepository,
  CreateChecklistData,
} from '../checklists-repository.js'
import type { VersoesRepository } from '../versoes-repository.js'

const colunas = {
  id: checklists.id,
  codigo: checklists.codigo,
  nome: checklists.nome,
  setorId: checklists.setorId,
}

export class MssqlChecklistsRepository implements ChecklistsRepository {
  constructor(
    private readonly db: Database,
    private readonly versoesRepository: VersoesRepository,
  ) {}

  async findMany({ setorId }: { setorId?: number }) {
    return this.db
      .select(colunas)
      .from(checklists)
      .where(
        setorId === undefined ? undefined : eq(checklists.setorId, setorId),
      )
      .orderBy(asc(checklists.nome))
  }

  async findById(id: number) {
    const [checklist] = await this.db
      .select(colunas)
      .from(checklists)
      .where(eq(checklists.id, id))

    return checklist ?? null
  }

  async findByCodigo(codigo: string) {
    const [checklist] = await this.db
      .select(colunas)
      .from(checklists)
      .where(eq(checklists.codigo, codigo))

    return checklist ?? null
  }

  async createWithFirstVersion(data: CreateChecklistData) {
    const [checklist] = await this.db
      .insert(checklists)
      .output(colunas)
      .values(data)
    if (!checklist) throw new Error('Insert em checklist não devolveu a linha')

    // A primeira versão é criada pelo repositório de versões, já ATIVA
    const versao = await this.versoesRepository.Findcreate({
      checklistId: checklist.id,
      numeroVersao: 1,
      status: 'ATIVA',
    })

    return { checklist, versao }
  }
}
