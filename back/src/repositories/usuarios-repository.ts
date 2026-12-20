export const PERFIS = ['ADM', 'USER'] as const
export type Perfil = (typeof PERFIS)[number]

export interface Usuario {
  id: number
  nome: string
  matricula: string
  perfil: Perfil
  setorId: number
}

// Só o login precisa do hash: as outras buscas nunca o devolvem
export interface UsuarioComSenha extends Usuario {
  senhaHash: string
}

export interface CreateUsuarioData {
  nome: string
  matricula: string
  senhaHash: string
  perfil: Perfil
  setorId: number
}

export interface UsuariosRepository {
  findMany(): Promise<Usuario[]>

  findById(id: number): Promise<Usuario | null>

  findByMatricula(matricula: string): Promise<UsuarioComSenha | null>

  create(data: CreateUsuarioData): Promise<Usuario>
}
