import { UnauthorizedError } from '../../../_errors/auth-errors/unauthorized-error.js'
import type { UsuariosRepository } from '../../../repositories/usuarios-repository.js'

// Relê o usuário a cada request: perfil e setor mudados no banco valem na hora
export class GetAuthenticatedUser {
  constructor(private readonly usuariosRepository: UsuariosRepository) {}

  async execute(usuarioId: number) {
    const user = await this.usuariosRepository.findById(usuarioId)

    if (!user) throw new UnauthorizedError()

    return { user }
  }
}
