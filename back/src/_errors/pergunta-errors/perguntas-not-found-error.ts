import { AppError } from '../../shared/errors/app-error.js'

// Nenhuma pergunta encontrada para a versão informada
export class PerguntasNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'PERGUNTAS_NOT_FOUND'

  constructor() {
    super('Nenhuma pergunta encontrada para essa versão.')
  }
}
