// The company-wide user register: core.[User], shared by every app. The CheckList
// adds a person on their first login and never changes an existing row (name,
// email and Active belong to the register, not to the CheckList).

export interface User {
  employeeNumber: string // digits, no leading zeros
  name: string
  email: string | null
  active: boolean
}

export interface CreateUserData {
  employeeNumber: string
  name: string
  email: string | null
}

export interface UsersRepository {
  findByEmployeeNumber(employeeNumber: string): Promise<User | null>
  /**
   * Inserts the person if they are not there yet. Never fails because someone
   * else got there first (two first logins at the same time) and never
   * overwrites an existing row.
   */
  createIfMissing(data: CreateUserData): Promise<void>
}
