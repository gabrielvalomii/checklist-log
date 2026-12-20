import { AppError } from '../../shared/errors/app-error.js'

// O banco não devolveu a pergunta depois do insert: falha inesperada
export class PerguntaNotCreatedError extends AppError {
  readonly statusCode = 500
  readonly code = 'PERGUNTA_NOT_CREATED'

  constructor() {
    super('Não foi possível criar a pergunta.')
  }
}
