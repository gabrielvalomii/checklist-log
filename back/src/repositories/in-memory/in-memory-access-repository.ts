import type { AccessRepository } from '../access-repository.js'

export interface AccessGrant {
  employeeNumber: string // digits, like portal identity_key
  role: string // ADMIN | USER
  active: boolean
}

// Fake access for unit tests: `items` is portal.AppUserRole (one row per
// role).
export class InMemoryAccessRepository implements AccessRepository {
  public items: AccessGrant[] = []

  async findActiveRoles(employeeNumber: string) {
    return this.items
      .filter((g) => g.active && g.employeeNumber === employeeNumber)
      .map((g) => g.role)
  }
}
