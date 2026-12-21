import { AppError } from '../../shared/errors/app-error.js'

export class TooManyLoginAttemptsError extends AppError {
  readonly statusCode = 429
  readonly code = 'TOO_MANY_LOGIN_ATTEMPTS'

  constructor() {
    super('Muitas tentativas de login. Aguarde um minuto e tente novamente.')
  }
}
