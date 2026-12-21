import { AppError } from '../../shared/errors/app-error.js'

// No session cookie, or an expired / tampered token, or the user was removed
// or deactivated after logging in.
export class UnauthorizedError extends AppError {
  readonly statusCode = 401
  readonly code = 'UNAUTHORIZED'

  constructor() {
    super('Faça login para continuar.')
  }
}
