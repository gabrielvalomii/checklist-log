import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import type { UsuariosRepository } from '../../../repositories/usuarios-repository.js'
import { isAdmin } from '../../auth/is-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

export class GetUsuarios {
  constructor(private readonly usuariosRepository: UsuariosRepository) {}

  async execute(user: SessionUser) {
    if (!isAdmin(user)) throw new AdminOnlyError()

    const usuarios = await this.usuariosRepository.findMany()

    return { usuarios }
  }
}
