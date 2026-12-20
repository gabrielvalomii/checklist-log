import { AppError } from '../../shared/errors/app-error.js'

export class VersaoAlreadyActiveError extends AppError {
  readonly statusCode = 409
  readonly code = 'VERSAO_ALREADY_ACTIVE'

  constructor() {
    super('Essa versão já está ativa.')
  }
}
