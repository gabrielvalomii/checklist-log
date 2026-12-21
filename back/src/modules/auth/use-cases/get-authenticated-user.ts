import type { AccessRepository } from '../../../repositories/access-repository.js'
import { toSessionUser } from '../session-user.js'

interface GetAuthenticatedUserUseCaseRequest {
  // Both from the session token
  employeeNumber: string
  name: string
}

// Loads the person behind a session on every protected request. Reading the
// portal roles instead of trusting the token means giving or removing ADMIN
// applies on the next request (after the access cache), without waiting for
// the session to expire. Without a role the person is a USER: a valid
// company login is enough to use the CheckList.
export class GetAuthenticatedUser {
  constructor(private readonly accessRepository: AccessRepository) {}

  async execute({ employeeNumber, name }: GetAuthenticatedUserUseCaseRequest) {
    const portalRoles =
      await this.accessRepository.findActiveRoles(employeeNumber)

    return { user: toSessionUser({ employeeNumber, name, portalRoles }) }
  }
}
