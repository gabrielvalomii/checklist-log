import { AppError } from '../../shared/errors/app-error.js'

// The domain password is right, but the account has no employee number in
// Active Directory (or one that does not fit core.[User]), and the employee
// number is what identifies CheckList users.
export class EmployeeNumberNotFoundError extends AppError {
  readonly statusCode = 403
  readonly code = 'EMPLOYEE_NUMBER_NOT_FOUND'

  constructor() {
    super(
      'Sua conta de rede não tem matrícula cadastrada. Entre com matrícula e PIN ou procure o TI.',
    )
  }
}
