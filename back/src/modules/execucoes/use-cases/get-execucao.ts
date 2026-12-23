import { ExecucaoNotFoundError } from '../../../_errors/execucao-errors/execucao-not-found-error.js'
import type { ExecucoesRepository } from '../../../repositories/execucoes-repository.js'
import type { RespostasRepository } from '../../../repositories/respostas-repository.js'

// One execution with its answers, each with the title and the exact text of
// the question that was answered. Anyone with access to the CheckList may
// see it (requireAuth already checked).
export class GetExecucao {
  constructor(
    private readonly execucoesRepository: ExecucoesRepository,
    private readonly respostasRepository: RespostasRepository,
  ) {}

  async execute(execucaoId: number) {
    // Independent queries go together (remote database)
    const [execucao, respostas] = await Promise.all([
      this.execucoesRepository.findById(execucaoId),
      this.respostasRepository.findMany(execucaoId),
    ])
    if (!execucao) throw new ExecucaoNotFoundError() // 404

    return { execucao, respostas }
  }
}
