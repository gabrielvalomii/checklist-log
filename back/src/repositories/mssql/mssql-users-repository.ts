import { and, asc, eq, like, or } from 'drizzle-orm'
import { users } from '../../db/core-schema.js'
import type { Database } from '../../db/index.js'
import type { CreateUserData, UsersRepository } from '../users-repository.js'

// In a LIKE pattern %, _ and [ are wildcards: wrapped in [] they are just
// text, so someone typing "50%" searches for "50%"
function escapeLike(text: string) {
  return text.replace(/[%_[]/g, (char) => `[${char}]`)
}

// SQL Server error numbers for a duplicate: 2627 = PRIMARY KEY / UNIQUE
// constraint (PK_User), 2601 = unique index (UX_User_Email).
const DUPLICATE_KEY = 2627
const DUPLICATE_INDEX = 2601

// Drizzle wraps the driver error; the SQL Server number is on it or on a
// `cause` further down.
function sqlErrorNumber(error: unknown): number | null {
  let current: unknown = error
  for (let depth = 0; current && depth < 5; depth++) {
    const number = (current as { number?: unknown }).number
    if (typeof number === 'number') return number
    current = (current as { cause?: unknown }).cause
  }
  return null
}

export class MssqlUsersRepository implements UsersRepository {
  constructor(private readonly db: Database) {}

  async findByEmployeeNumber(employeeNumber: string) {
    const [user] = await this.db
      .select({
        employeeNumber: users.employeeNumber,
        name: users.name,
        email: users.email,
        active: users.active,
      })
      .from(users)
      .where(eq(users.employeeNumber, employeeNumber))

    return user ?? null
  }

  async searchActive(term: string, limit: number) {
    const text = term.trim()
    const digits = /^\d+$/.test(text) ? text.replace(/^0+/, '') : null

    return this.db
      .select({
        employeeNumber: users.employeeNumber,
        name: users.name,
        email: users.email,
        active: users.active,
      })
      .from(users)
      .where(
        and(
          eq(users.active, true),
          or(
            // The column collation ignores case and accents (Joao = João)
            like(users.name, `%${escapeLike(text)}%`),
            digits ? like(users.employeeNumber, `${digits}%`) : undefined,
          ),
        ),
      )
      .orderBy(asc(users.name))
      .offset(0)
      .fetch(limit)
  }

  async createIfMissing({ employeeNumber, name, email }: CreateUserData) {
    try {
      await this.insert(employeeNumber, name, email)
    } catch (error) {
      const number = sqlErrorNumber(error)

      // Same employee number inserted a moment ago (two first logins at
      // once): the person exists, which is all we wanted.
      if (number === DUPLICATE_KEY) return

      // The email already belongs to another row of the register. The email
      // is optional, so the person is still registered, without it.
      if (number === DUPLICATE_INDEX && email !== null) {
        try {
          await this.insert(employeeNumber, name, null)
        } catch (retryError) {
          if (sqlErrorNumber(retryError) !== DUPLICATE_KEY) throw retryError
        }
        return
      }

      throw error
    }
  }

  // Active, CreatedAt and UpdatedAt are left to the column defaults
  private async insert(
    employeeNumber: string,
    name: string,
    email: string | null,
  ) {
    await this.db.insert(users).values({ employeeNumber, name, email })
  }
}
