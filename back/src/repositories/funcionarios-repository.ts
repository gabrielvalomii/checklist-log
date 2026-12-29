// Company employees table: read only (it is not ours)
export interface Funcionario {
  employeeNumber: string
  nome: string
  cargo: string | null
}

export interface FuncionariosRepository {
  findByEmployeeNumber(employeeNumber: string): Promise<Funcionario | null>
}
