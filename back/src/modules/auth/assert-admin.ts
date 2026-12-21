import { AdminOnlyError } from '../../_errors/auth-errors/admin-only-error.js'
import type { SessionUser } from './session-user.js'

// "May you do this?" (403) for the actions reserved to CheckList administrators.
// Called by the use case, since permission lives there (requireAuth only
// answers "who are you?").
export function assertAdmin(user: SessionUser) {
  if (!user.isAdmin) throw new AdminOnlyError()
}
