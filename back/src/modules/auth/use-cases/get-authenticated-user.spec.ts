import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryAccessRepository } from '../../../repositories/in-memory/in-memory-access-repository.js'
import { GetAuthenticatedUser } from './get-authenticated-user.js'

let accessRepository: InMemoryAccessRepository
let sut: GetAuthenticatedUser

describe('GetAuthenticatedUser', () => {
  beforeEach(() => {
    accessRepository = new InMemoryAccessRepository()
    sut = new GetAuthenticatedUser(accessRepository)
  })

  it('returns the person of the session with the current roles', async () => {
    accessRepository.items.push(
      { employeeNumber: '1234', role: 'USER', active: true },
      { employeeNumber: '1234', role: 'ADMIN', active: true },
    )

    const { user } = await sut.execute({
      employeeNumber: '1234',
      name: 'John Doe',
    })

    expect(user).toEqual({
      employeeNumber: '1234',
      displayName: 'John Doe',
      roles: ['USER', 'ADMIN'],
      isAdmin: true,
    })
  })

  it('treats a person without portal roles as USER', async () => {
    const { user } = await sut.execute({
      employeeNumber: '1234',
      name: 'John Doe',
    })

    expect(user.roles).toEqual(['USER'])
    expect(user.isAdmin).toBe(false)
  })

  it('applies a removed ADMIN role on the next request', async () => {
    const grant = { employeeNumber: '1234', role: 'ADMIN', active: true }
    accessRepository.items.push(grant)
    grant.active = false

    const { user } = await sut.execute({
      employeeNumber: '1234',
      name: 'John Doe',
    })

    expect(user.isAdmin).toBe(false)
  })
})
