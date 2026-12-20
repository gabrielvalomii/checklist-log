import { AdminOnlyError } from '../../_errors/auth-errors/admin-only-error.js'
import { isAdmin } from './is-admin.js'
import type { SessionUser } from './session-user.js'

// Trava quem não é ADM: lança o erro (403) e o use case para aqui.
// Se for ADM, não faz nada e o código segue.
export function ensureAdmin(user: SessionUser): void {
  if (!isAdmin(user)) throw new AdminOnlyError()
}
