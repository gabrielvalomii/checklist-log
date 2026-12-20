import { AppError } from '../../shared/errors/app-error.js'

// O plantId informado não existe
export class PlantNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'PLANT_NOT_FOUND'

  constructor() {
    super('Planta não encontrada.')
  }
}
