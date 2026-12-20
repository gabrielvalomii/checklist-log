import { AppError } from '../../shared/errors/app-error.js'

// O setorId informado não existe
export class SetorNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'SETOR_NOT_FOUND'

  constructor() {
    super('Setor não encontrado.')
  }
}
