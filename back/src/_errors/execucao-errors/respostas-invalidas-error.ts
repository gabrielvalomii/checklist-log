import { AppError } from '../../shared/errors/app-error.js'

// The answers do not match the questions of the active version: a question
// is missing, repeated, or belongs to another version/checklist.
export class RespostasInvalidasError extends AppError {
  readonly statusCode = 400
  readonly code = 'RESPOSTAS_INVALIDAS'

  constructor() {
    super(
      'Responda cada pergunta da versão atual do checklist uma vez (sem faltar nem repetir).',
    )
  }
}
