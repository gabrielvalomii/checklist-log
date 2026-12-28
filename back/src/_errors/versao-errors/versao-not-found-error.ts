import { AppError } from '../../shared/errors/app-error.js'

// No version with this id (e.g. a wrong :versaoId in the URL).
export class VersaoNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'VERSAO_NOT_FOUND'

  constructor() {
    super('Versão não encontrada.')
  }
}
