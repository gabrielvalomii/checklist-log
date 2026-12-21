import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AccessRepository } from './access-repository.js'
import { CachedAccessRepository } from './cached-access-repository.js'

const TTL = 60_000

let inner: AccessRepository & {
  findActiveRoles: ReturnType<typeof vi.fn>
}
let clock: number
let sut: CachedAccessRepository

describe('CachedAccessRepository', () => {
  beforeEach(() => {
    inner = {
      findActiveRoles: vi.fn().mockResolvedValue(['USER']),
    }
    clock = 1_000
    sut = new CachedAccessRepository(inner, TTL, () => clock)
  })

  it('goes to the database once within the ttl', async () => {
    await sut.findActiveRoles('123')
    clock += TTL - 1
    const roles = await sut.findActiveRoles('123')

    expect(roles).toEqual(['USER'])
    expect(inner.findActiveRoles).toHaveBeenCalledTimes(1)
  })

  it('reads the database again after the ttl and sees the new roles', async () => {
    await sut.findActiveRoles('123')
    inner.findActiveRoles.mockResolvedValue(['USER', 'ADMIN'])
    clock += TTL

    expect(await sut.findActiveRoles('123')).toEqual(['USER', 'ADMIN'])
    expect(inner.findActiveRoles).toHaveBeenCalledTimes(2)
  })

  it('keeps each employee number separate', async () => {
    await sut.findActiveRoles('123')
    await sut.findActiveRoles('456')

    expect(inner.findActiveRoles).toHaveBeenCalledTimes(2)
  })

  it('caches empty answers too (a plain USER is the common case)', async () => {
    inner.findActiveRoles.mockResolvedValue([])

    await sut.findActiveRoles('123')
    expect(await sut.findActiveRoles('123')).toEqual([])

    expect(inner.findActiveRoles).toHaveBeenCalledTimes(1)
  })

  it('does not cache a failed lookup', async () => {
    inner.findActiveRoles.mockRejectedValueOnce(new Error('db down'))
    await expect(sut.findActiveRoles('123')).rejects.toThrow('db down')

    expect(await sut.findActiveRoles('123')).toEqual(['USER'])
  })

  it('shares one query between simultaneous requests of the same person', async () => {
    await Promise.all([
      sut.findActiveRoles('123'),
      sut.findActiveRoles('123'),
      sut.findActiveRoles('123'),
    ])

    expect(inner.findActiveRoles).toHaveBeenCalledTimes(1)
  })

  it('is off when the ttl is 0', async () => {
    const off = new CachedAccessRepository(inner, 0, () => clock)

    await off.findActiveRoles('123')
    await off.findActiveRoles('123')

    expect(inner.findActiveRoles).toHaveBeenCalledTimes(2)
  })
})
