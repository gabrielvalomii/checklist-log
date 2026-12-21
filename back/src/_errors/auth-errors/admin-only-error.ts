import { AppError } from '../../shared/errors/app-error.js'

// The person is logged in but the action is only for CheckList administrators
// (role ADMIN in portal.AppUserRole).
export class AdminOnlyError extends AppError {
  readonly statusCode = 403
  readonly code = 'ADMIN_ONLY'

  constructor() {
    super('Apenas administradores do CheckList podem fazer isso.')
  }
}
