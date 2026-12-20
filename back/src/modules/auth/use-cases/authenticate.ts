import { InvalidCredentialsError } from '../../../_errors/auth-errors/invalid-credentials-error.js'
import type { UsuariosRepository } from '../../../repositories/usuarios-repository.js'
import { verifyPassword } from '../../../shared/password.js'

interface AuthenticateInput {
  matricula: string
  senha: string
}

export class Authenticate {
  constructor(private readonly usuariosRepository: UsuariosRepository) {}

  async execute({ matricula, senha }: AuthenticateInput) {
    const usuario = await this.usuariosRepository.findByMatricula(matricula)

    // Matrícula inexistente e senha errada dão o mesmo erro
    if (!usuario || !(await verifyPassword(senha, usuario.senhaHash))) {
      throw new InvalidCredentialsError()
    }

    const { senhaHash: _, ...user } = usuario

    return { user }
  }
}
