import { AppError } from '../../shared/errors/app-error.js'

// Another checklist already uses this code.
export class ChecklistCodeAlreadyExistsError extends AppError {
  readonly statusCode = 409
  readonly code = 'CHECKLIST_CODE_ALREADY_EXISTS'

  constructor() {
    super('Já existe um checklist com este código.')
  }
}
