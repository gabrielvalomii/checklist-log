import { AppError } from '../../shared/errors/app-error.js'

// A matrícula é única
export class MatriculaAlreadyExistsError extends AppError {
  readonly statusCode = 409
  readonly code = 'MATRICULA_ALREADY_EXISTS'

  constructor() {
    super('Já existe um usuário com essa matrícula.')
  }
}
