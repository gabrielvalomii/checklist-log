import type { SessionUser } from '../modules/auth/session-user.js'

// Usuário logado para os testes dos use cases
export function makeUser(override: Partial<SessionUser> = {}): SessionUser {
  return {
    id: 1,
    nome: 'Admin',
    matricula: '1',
    perfil: 'ADM',
    setorId: 1,
    ...override,
  }
}
