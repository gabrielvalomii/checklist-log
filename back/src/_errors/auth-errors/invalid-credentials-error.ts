import { AppError } from '../../shared/errors/app-error.js'

// Não diz qual dos dois errou: assim ninguém descobre matrículas válidas
export class InvalidCredentialsError extends AppError {
  readonly statusCode = 401
  readonly code = 'INVALID_CREDENTIALS'

  constructor() {
    super('Matrícula ou senha inválida.')
  }
}
