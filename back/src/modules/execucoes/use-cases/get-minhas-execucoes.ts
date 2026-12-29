import type { ExecucoesRepository } from '../../../repositories/execucoes-repository.js'

// The history of the logged-in person: the executions saved with their
// employee number, newest first.
export class GetMinhasExecucoes {
  constructor(private readonly execucoesRepository: ExecucoesRepository) {}

  async execute(employeeNumber: string) {
    const execucoes =
      await this.execucoesRepository.findManyByEmployeeNumber(employeeNumber)

    return { execucoes }
  }
}
