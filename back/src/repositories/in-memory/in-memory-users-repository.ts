import type {
  CreateUserData,
  User,
  UsersRepository,
} from '../users-repository.js'

// Fake core.[User] for unit tests.
export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findByEmployeeNumber(employeeNumber: string) {
    return this.items.find((u) => u.employeeNumber === employeeNumber) ?? null
  }

  async searchActive(term: string, limit: number) {
    const text = term.trim().toLowerCase()
    const digits = /^\d+$/.test(text) ? text.replace(/^0+/, '') : null

    return this.items
      .filter(
        (u) =>
          u.active &&
          (u.name.toLowerCase().includes(text) ||
            (digits !== null && u.employeeNumber.startsWith(digits))),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, limit)
  }

  async createIfMissing(data: CreateUserData) {
    if (await this.findByEmployeeNumber(data.employeeNumber)) return

    // Like the filtered unique index: a taken email is dropped, not an error
    const emailTaken =
      data.email !== null && this.items.some((u) => u.email === data.email)

    this.items.push({
      ...data,
      email: emailTaken ? null : data.email,
      active: true,
    })
  }
}
