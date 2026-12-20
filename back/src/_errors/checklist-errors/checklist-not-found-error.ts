import { AppError } from '../../shared/errors/app-error.js'

// Não existe, ou é de outro setor e o usuário não é ADM
export class ChecklistNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'CHECKLIST_NOT_FOUND'

  constructor() {
    super('Checklist não encontrado.')
  }
}
