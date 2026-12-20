import { AdminOnlyError } from '../../../_errors/auth-errors/admin-only-error.js'
import { SetorNotFoundError } from '../../../_errors/setor-errors/setor-not-found-error.js'
import { MatriculaAlreadyExistsError } from '../../../_errors/usuario-errors/matricula-already-exists-error.js'
import type { SetoresRepository } from '../../../repositories/setores-repository.js'
import type {
  Perfil,
  UsuariosRepository,
} from '../../../repositories/usuarios-repository.js'
import { hashPassword } from '../../../shared/password.js'
import { isAdmin } from '../../auth/is-admin.js'
import type { SessionUser } from '../../auth/session-user.js'

// Chega a senha; o repositório recebe só o hash
interface CreateUsuarioInput {
  nome: string
  matricula: string
  senha: string
  perfil: Perfil
  setorId: number
}

export class CreateUsuario {
  constructor(
    private readonly usuariosRepository: UsuariosRepository,
    private readonly setoresRepository: SetoresRepository,
  ) {}

  async execute(user: SessionUser, { senha, ...data }: CreateUsuarioInput) {
    if (!isAdmin(user)) throw new AdminOnlyError()

    const setor = await this.setoresRepository.findById(data.setorId)
    if (!setor) throw new SetorNotFoundError()

    const matriculaEmUso = await this.usuariosRepository.findByMatricula(
      data.matricula,
    )
    if (matriculaEmUso) throw new MatriculaAlreadyExistsError()

    const usuario = await this.usuariosRepository.create({
      ...data,
      senhaHash: await hashPassword(senha),
    })

    return { usuario }
  }
}
