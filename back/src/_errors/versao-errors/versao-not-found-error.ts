import { AppError } from '../../shared/errors/app-error.js'

// O versaoId informado não existe
export class VersaoNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'VERSAO_NOT_FOUND'

  constructor() {
    super('Versão não encontrada.')
  }
}
