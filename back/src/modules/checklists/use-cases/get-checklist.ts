import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { PerguntasRepository } from '../../../repositories/perguntas-repository.js'
import type { TitulosRepository } from '../../../repositories/titulos-repository.js'

// One checklist with its ACTIVE version: the titles, each with its questions
// inside (the screen opened when a card is clicked, to answer or to edit).
// One request for the screen, always 3 queries, however many titles.
// Anyone with access to the CheckList may open it (requireAuth already
// checked).
export class GetChecklist {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly titulosRepository: TitulosRepository,
    private readonly perguntasRepository: PerguntasRepository,
  ) {}

  async execute(checklistId: number) {
    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError() // 404

    // 1. The active version (the highest one)
    const versao = await this.titulosRepository.findUltimaVersao(checklistId)
    // No title yet: no version and an empty form
    if (versao === null) return { checklist, versao: null, titulos: [] }

    // 2. The titles of that version, then the questions of ALL of them at
    // once (WHERE TituloId IN (...))
    const titulos = await this.titulosRepository.findMany(checklistId, versao)
    const perguntas = await this.perguntasRepository.findManyByTitulos(
      titulos.map((t) => t.id),
    )

    // 3. Puts each question inside its title
    return {
      checklist,
      versao,
      titulos: titulos.map((t) => ({
        id: t.id,
        nome: t.nome,
        perguntas: perguntas
          .filter((p) => p.tituloId === t.id)
          .map((p) => ({
            id: p.id,
            pergunta: p.pergunta,
            descricao: p.descricao,
          })),
      })),
    }
  }
}
