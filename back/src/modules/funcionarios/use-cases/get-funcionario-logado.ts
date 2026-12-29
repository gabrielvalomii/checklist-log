import type { FuncionariosRepository } from '../../../repositories/funcionarios-repository.js'

interface GetFuncionarioLogadoRequest {
  employeeNumber: string // of the session
  nomeLogin: string // displayName of the session
}

// Name and job title of the logged-in person, from the company employees
// table: they fill the inspector fields of the sheet (not editable). Someone
// missing from the table gets the login name and no job title.
export class GetFuncionarioLogado {
  constructor(
    private readonly funcionariosRepository: FuncionariosRepository,
  ) {}

  async execute({ employeeNumber, nomeLogin }: GetFuncionarioLogadoRequest) {
    const funcionario =
      await this.funcionariosRepository.findByEmployeeNumber(employeeNumber)

    return {
      funcionario: {
        employeeNumber,
        nome: funcionario?.nome ?? nomeLogin,
        cargo: funcionario?.cargo ?? null,
      },
    }
  }
}
