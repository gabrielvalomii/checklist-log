import { AppError } from '../../shared/errors/app-error.js'

// No checklist with this id (e.g. a wrong :checklistId in the URL).
export class ChecklistNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'CHECKLIST_NOT_FOUND'

  constructor() {
    super('Checklist não encontrado.')
  }
}
