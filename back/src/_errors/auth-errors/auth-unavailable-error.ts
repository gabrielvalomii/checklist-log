import { AppError } from '../../shared/errors/app-error.js'

// The login source (MyHD or Active Directory) is down, timed out or answered
// with a server error.
export class AuthUnavailableError extends AppError {
  readonly statusCode = 503
  readonly code = 'AUTH_UNAVAILABLE'

  constructor() {
    super(
      'Não foi possível falar com o servidor de login. Tente de novo em instantes.',
    )
  }
}
