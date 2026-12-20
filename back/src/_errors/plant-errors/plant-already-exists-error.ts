import { AppError } from '../../shared/errors/app-error.js'

export class PlantAlreadyExistsError extends AppError {
  readonly statusCode = 409
  readonly code = 'PLANT_ALREADY_EXISTS'

  constructor() {
    super('Já existe uma planta com esse nome.')
  }
}
