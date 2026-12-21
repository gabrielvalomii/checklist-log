import type { AccessRepository } from './access-repository.js'

interface Entry<T> {
  expiresAt: number
  value: Promise<T>
}

// Decorator over any AccessRepository that remembers, for `ttlMs`, the roles
// of each employee number. Used only for the
// per-request session check: the database is remote (~250 ms per query), and
// re-reading access on every request doubled the latency of every route.
//
// Trade-off (accepted): giving or removing ADMIN in the portal applies to
// sessions already open after at most `ttlMs`.
//
// Empty answers ARE remembered too: since the real login, "no role" is not
// "no access" but a plain USER, the most common case, and leaving it out of
// the cache would send most requests to the database. Failures are never
// remembered. `ttlMs <= 0` turns the cache off.
export class CachedAccessRepository implements AccessRepository {
  private readonly roles = new Map<string, Entry<string[]>>()

  constructor(
    private readonly inner: AccessRepository,
    private readonly ttlMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  findActiveRoles(employeeNumber: string) {
    return this.remember(this.roles, employeeNumber, () =>
      this.inner.findActiveRoles(employeeNumber),
    )
  }

  private async remember<T>(
    entries: Map<string, Entry<T>>,
    key: string,
    load: () => Promise<T>,
  ): Promise<T> {
    if (this.ttlMs <= 0) return load()

    const cached = entries.get(key)
    if (cached && cached.expiresAt > this.now()) return cached.value

    // The promise is stored (not the result): simultaneous requests of the
    // same person wait for one query instead of each running their own.
    const value = load()
    const entry: Entry<T> = { expiresAt: this.now() + this.ttlMs, value }
    entries.set(key, entry)

    try {
      return await value
    } catch (error) {
      // Removes the entry only if it is still the one this call created
      if (entries.get(key) === entry) entries.delete(key)
      throw error
    }
  }
}
