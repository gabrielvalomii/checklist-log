import { ChecklistNotFoundError } from '../../../_errors/checklist-errors/checklist-not-found-error.js'
import { ChecklistSemPerguntasError } from '../../../_errors/execucao-errors/checklist-sem-perguntas-error.js'
import { RespostasInvalidasError } from '../../../_errors/execucao-errors/respostas-invalidas-error.js'
import type { ChecklistsRepository } from '../../../repositories/checklists-repository.js'
import type { ExecucoesRepository } from '../../../repositories/execucoes-repository.js'
import type { FuncionariosRepository } from '../../../repositories/funcionarios-repository.js'
import type { PerguntasRepository } from '../../../repositories/perguntas-repository.js'
import type { TitulosRepository } from '../../../repositories/titulos-repository.js'

interface CreateExecucaoRequest {
  checklistId: number
  employeeNumber: string // of who is logged in
  nomeLogin: string // displayName of the session
  respostas: {
    perguntaId: number
    resposta: string
    observacao?: string | null
  }[]
}

// Saves a filled-in sheet: the execution and all its answers, in one request
// and one transaction. It answers the ACTIVE version of the checklist, and
// every question of that version must be answered exactly once. Anyone with
// access to the CheckList may answer (requireAuth already checked).
export class CreateExecucao {
  constructor(
    private readonly checklistsRepository: ChecklistsRepository,
    private readonly titulosRepository: TitulosRepository,
    private readonly perguntasRepository: PerguntasRepository,
    private readonly execucoesRepository: ExecucoesRepository,
    private readonly funcionariosRepository: FuncionariosRepository,
  ) {}

  async execute({
    checklistId,
    employeeNumber,
    nomeLogin,
    respostas,
  }: CreateExecucaoRequest) {
    const checklist = await this.checklistsRepository.findById(checklistId)
    if (!checklist) throw new ChecklistNotFoundError() // 404

    // 1. Which version is being answered: the active one (the highest)
    const versao = await this.titulosRepository.findUltimaVersao(checklistId)
    if (versao === null) throw new ChecklistSemPerguntasError() // 409

    // 2. The questions of that version: its titles, then their questions
    const titulos = await this.titulosRepository.findMany(checklistId, versao)
    const perguntas = await this.perguntasRepository.findManyByTitulos(
      titulos.map((t) => t.id),
    )

    // 3. Each question of the version answered exactly once, nothing else:
    //    - same amount of answers as questions (none missing)
    //    - no question answered twice
    //    - every answer is for a question of this version
    const idsDaVersao = new Set(perguntas.map((p) => p.id))
    const idsRespondidos = new Set(respostas.map((r) => r.perguntaId))
    const valido =
      respostas.length === idsDaVersao.size &&
      idsRespondidos.size === respostas.length &&
      respostas.every((r) => idsDaVersao.has(r.perguntaId))
    if (!valido) throw new RespostasInvalidasError() // 400

    // 4. The inspector: name and job title of who is logged in, from the
    //    company employees table (not typed). Missing from it: login name
    const funcionario =
      await this.funcionariosRepository.findByEmployeeNumber(employeeNumber)

    // 5. Saves the sheet
    const execucao = await this.execucoesRepository.create({
      checklistId,
      versao,
      inspetorResponsavel: funcionario?.nome ?? nomeLogin,
      cargoCrea: funcionario?.cargo ?? null,
      employeeNumber,
      respostas: respostas.map((r) => ({
        perguntaId: r.perguntaId,
        resposta: r.resposta,
        // An empty or missing observation is saved as NULL
        observacao: r.observacao || null,
      })),
    })

    return { execucao }
  }
}