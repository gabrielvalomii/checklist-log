import { AppError } from '../../shared/errors/app-error.js'

// Mesmo nome na mesma planta
export class SetorAlreadyExistsError extends AppError {
  readonly statusCode = 409
  readonly code = 'SETOR_ALREADY_EXISTS'

  constructor() {
    super('Já existe um setor com esse nome nessa planta.')
  }
}
