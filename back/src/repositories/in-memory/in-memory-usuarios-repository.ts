import type {
  CreateUsuarioData,
  UsuarioComSenha,
  UsuariosRepository,
} from '../usuarios-repository.js'

export class InMemoryUsuariosRepository implements UsuariosRepository {
  public items: UsuarioComSenha[] = []

  async findMany() {
    return this.items
      .map(({ senhaHash: _, ...usuario }) => usuario)
      .toSorted((a, b) => a.nome.localeCompare(b.nome))
  }

  async findById(id: number) {
    const usuario = this.items.find((item) => item.id === id)
    if (!usuario) return null
    const { senhaHash: _, ...semSenha } = usuario
    return semSenha
  }

  async findByMatricula(matricula: string) {
    return this.items.find((item) => item.matricula === matricula) ?? null
  }

  async create(data: CreateUsuarioData) {
    const usuario: UsuarioComSenha = { id: this.items.length + 1, ...data }
    this.items.push(usuario)
    const { senhaHash: _, ...semSenha } = usuario
    return semSenha
  }
}
