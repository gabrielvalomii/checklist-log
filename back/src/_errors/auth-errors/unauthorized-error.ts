import { AppError } from '../../shared/errors/app-error.js'

// Sem sessão, sessão vencida ou usuário que não existe mais
export class UnauthorizedError extends AppError {
  readonly statusCode = 401
  readonly code = 'UNAUTHORIZED'

  constructor() {
    super('Faça login para continuar.')
  }
}
