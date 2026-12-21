import { AppError } from '../../shared/errors/app-error.js'

// No sector with this id (e.g. a wrong sectorId in the body).
export class SectorNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'SECTOR_NOT_FOUND'

  constructor() {
    super('Setor não encontrado.')
  }
}
