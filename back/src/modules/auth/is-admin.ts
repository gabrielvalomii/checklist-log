import type { SessionUser } from './session-user.js'

// true = é administrador. Os use cases chamam antes de qualquer escrita
// restrita: if (!isAdmin(user)) throw new AdminOnlyError()
export function isAdmin(user: SessionUser): boolean {
  return user.perfil === 'ADM'
}
