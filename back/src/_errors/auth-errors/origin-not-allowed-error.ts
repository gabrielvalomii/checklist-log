import { AppError } from '../../shared/errors/app-error.js'

export class OriginNotAllowedError extends AppError {
  readonly statusCode = 403
  readonly code = 'ORIGIN_NOT_ALLOWED'

  constructor() {
    super('Origem da requisição não permitida.')
  }
}
