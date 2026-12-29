import { eq } from 'drizzle-orm'
import type { Database } from '../../db/index.js'
import { funcionarios } from '../../db/funcionarios-schema.js'
import type { FuncionariosRepository } from '../funcionarios-repository.js'

// Receives the FUNCIONARIOS_DB_* connection, not the CheckList one
export class MssqlFuncionariosRepository implements FuncionariosRepository {
  constructor(private readonly db: Database) {}

  async findByEmployeeNumber(employeeNumber: string) {
    const [funcionario] = await this.db
      .select()
      .from(funcionarios)
      .where(eq(funcionarios.employeeNumber, employeeNumber))

    return funcionario ?? null
  }
}
