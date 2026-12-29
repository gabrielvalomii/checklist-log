import type {
  Funcionario,
  FuncionariosRepository,
} from '../funcionarios-repository.js'

// Fake repository for unit tests: the company employees table in an array
export class InMemoryFuncionariosRepository implements FuncionariosRepository {
  public items: Funcionario[] = []

  async findByEmployeeNumber(employeeNumber: string) {
    return this.items.find((f) => f.employeeNumber === employeeNumber) ?? null
  }
}
