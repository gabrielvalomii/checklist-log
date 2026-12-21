import { AppError } from '../../shared/errors/app-error.js'

// Same message for unknown account and wrong password, so the API never
// reveals whether an employee number or a Windows account exists.
export class InvalidCredentialsError extends AppError {
  readonly statusCode = 401
  readonly code = 'INVALID_CREDENTIALS'

  constructor() {
    super('Usuário ou senha incorretos.')
  }
}
