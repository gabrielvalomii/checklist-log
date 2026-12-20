import { AppError } from '../../shared/errors/app-error.js'

// O código é único
export class ChecklistCodigoAlreadyExistsError extends AppError {
  readonly statusCode = 409
  readonly code = 'CHECKLIST_CODIGO_ALREADY_EXISTS'

  constructor() {
    super('Já existe um checklist com esse código.')
  }
}
