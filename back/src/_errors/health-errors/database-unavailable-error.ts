import { AppError } from '../../shared/errors/app-error.js'

// GET /health/ready: the API is up but the database does not answer
export class DatabaseUnavailableError extends AppError {
  readonly statusCode = 503
  readonly code = 'DATABASE_UNAVAILABLE'

  constructor() {
    super('Banco de dados indisponível.')
  }
}
