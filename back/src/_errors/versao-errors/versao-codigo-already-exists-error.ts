import { AppError } from '../../shared/errors/app-error.js'

// The checklist already has a version with this code (the same code may
// exist in other checklists).
export class VersaoCodigoAlreadyExistsError extends AppError {
  readonly statusCode = 409
  readonly code = 'VERSAO_CODIGO_ALREADY_EXISTS'

  constructor() {
    super('Este checklist já tem uma versão com este código.')
  }
}
