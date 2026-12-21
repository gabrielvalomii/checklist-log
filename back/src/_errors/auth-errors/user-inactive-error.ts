import { AppError } from '../../shared/errors/app-error.js'

// The password is right, but the person is deactivated in the company-wide
// user register (core.[User].Active = 0).
export class UserInactiveError extends AppError {
  readonly statusCode = 403
  readonly code = 'USER_INACTIVE'

  constructor() {
    super('Seu usuário está desativado. Procure o administrador do sistema.')
  }
}
