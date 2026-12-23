import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { SectorNotFoundError } from '../../../_errors/sector-errors/sector-not-found-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { ExecucoesRepository } from '../../../repositories/execucoes-repository.js'
import type { SectorsRepository } from '../../../repositories/sectors-repository.js'
import type { TitulosRepository } from '../../../repositories/titulos-repository.js'
import { assertAdmin } from '../../auth/assert-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

interface UpdateChecklistRequest {
  user: SessionUser
  checklistId: number
  nome: string
  sectorId: number
  tipoInspecao: string
  linha: string
  titulos: {
    nome: string
    perguntas: { pergunta: string; descricao?: string | null }[]
  }[]
}

// The "Editar" button: saves the whole form again. Only CheckList
// administrators may do it.
// - The active version was never answered: it is replaced IN PLACE (same
//   version number), nobody's history depends on it.
// - The active version has answers: the form becomes a NEW version (+1) and
//   the old one stays untouched, so the history shows what was answered.
export class UpdateChecklist {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly sectorsRepository: SectorsRepository,
    private readonly titulosRepository: TitulosRepository,
    private readonly execucoesRepository: ExecucoesRepository,
  ) {}

  async execute({
    user,
    checklistId,
    nome,
    sectorId,
    tipoInspecao,
    linha,
    titulos,
  }: UpdateChecklistRequest) {
    // May this person edit? (403)
    assertAdmin(user)

    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError() // 404

    const sector = await this.sectorsRepository.findById(sectorId)
    if (!sector) throw new SectorNotFoundError() // 404

    // Which version is active now, and did anyone answer it?
    const versaoAtual =
      await this.titulosRepository.findUltimaVersao(checklistId)
    const temRespostas =
      versaoAtual !== null &&
      (await this.execucoesRepository.existsByVersao(checklistId, versaoAtual))

    // The rule of the edit
    let versao: number
    let substituirVersao: boolean
    if (versaoAtual === null) {
      // Never had questions: this is the first version
      versao = 1
      substituirVersao = false
    } else if (temRespostas) {
      // Someone answered it: keep it and create the next one
      versao = versaoAtual + 1
      substituirVersao = false
    } else {
      // Nobody answered it: replace it in place
      versao = versaoAtual
      substituirVersao = true
    }

    const atualizado = await this.checklistsRepository.update({
      id: checklistId,
      nome,
      sectorId,
      tipoInspecao,
      linha,
      versao,
      substituirVersao,
      titulos: titulos.map((t) => ({
        nome: t.nome,
        perguntas: t.perguntas.map((p) => ({
          pergunta: p.pergunta,
          // An empty or missing description is saved as NULL
          descricao: p.descricao || null,
        })),
      })),
    })

    // versaoNova: true when a new version was created (the old one had
    // answers, or it is the first one)
    return {
      checklist: atualizado,
      versao,
      versaoNova: !substituirVersao,
    }
  }
}
