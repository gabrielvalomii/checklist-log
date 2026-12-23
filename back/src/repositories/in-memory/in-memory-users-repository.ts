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
