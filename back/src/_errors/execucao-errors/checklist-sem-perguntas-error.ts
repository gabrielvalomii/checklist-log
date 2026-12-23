import { AppError } from '../../shared/errors/app-error.js'

// The checklist has no title/question yet, so there is nothing to answer.
export class ChecklistSemPerguntasError extends AppError {
  readonly statusCode = 409
  readonly code = 'CHECKLIST_SEM_PERGUNTAS'

  constructor() {
    super('Este checklist ainda não tem perguntas para responder.')
  }
}
