import { AppError } from '../../shared/errors/app-error.js'

// No execution with this id (e.g. a wrong :execucaoId in the URL).
export class ExecucaoNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'EXECUCAO_NOT_FOUND'

  constructor() {
    super('Execução não encontrada.')
  }
}
