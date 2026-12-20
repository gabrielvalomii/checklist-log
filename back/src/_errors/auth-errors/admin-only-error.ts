import { AppError } from '../../shared/errors/app-error.js'

// Logado, mas sem perfil ADM
export class AdminOnlyError extends AppError {
  readonly statusCode = 403
  readonly code = 'ADMIN_ONLY'

  constructor() {
    super('Só administradores podem fazer isso.')
  }
}
