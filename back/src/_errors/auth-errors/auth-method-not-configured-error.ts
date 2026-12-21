import { AppError } from '../../shared/errors/app-error.js'

// The login method exists in the API, but its variables are not set on this
// server (e.g. LDAP_* empty in local development).
export class AuthMethodNotConfiguredError extends AppError {
  readonly statusCode = 503
  readonly code = 'AUTH_METHOD_NOT_CONFIGURED'

  constructor() {
    super('Este tipo de login não está configurado no servidor.')
  }
}
