import { beforeEach, describe, expect, it } from 'vitest'
import { AuthUnavailableError } from '../../../_errors/auth-errors/auth-unavailable-error.js'
import { InvalidCredentialsError } from '../../../_errors/auth-errors/invalid-credentials-error.js'
import { UserInactiveError } from '../../../_errors/auth-errors/user-inactive-error.js'
import { FakeAuthProvider } from '../../../providers/auth/in-memory/fake-auth-provider.js'
import { InMemoryAccessRepository } from '../../../repositories/in-memory/in-memory-access-repository.js'
import { InMemoryUsersRepository } from '../../../repositories/in-memory/in-memory-users-repository.js'
import { Authenticate } from './authenticate.js'

let authProvider: FakeAuthProvider
let usersRepository: InMemoryUsersRepository
let accessRepository: InMemoryAccessRepository
let sut: Authenticate

describe('Authenticate', () => {
  beforeEach(() => {
    authProvider = new FakeAuthProvider()
    usersRepository = new InMemoryUsersRepository()
    accessRepository = new InMemoryAccessRepository()
    sut = new Authenticate(authProvider, usersRepository, accessRepository)

    authProvider.accounts.push({
      login: '1234',
      employeeNumber: '1234',
      password: 'secret',
      name: 'John Doe',
      email: 'john@example.com',
    })
  })

  it('logs in a person without portal role as USER', async () => {
    const { user } = await sut.execute({ login: '1234', password: 'secret' })

    expect(user).toEqual({
      employeeNumber: '1234',
      displayName: 'John Doe',
      roles: ['USER'],
      isAdmin: false,
    })
  })

  it('gives ADMIN to whom the portal says so', async () => {
    accessRepository.items.push({
      employeeNumber: '1234',
      role: 'ADMIN',
      active: true,
    })

    const { user } = await sut.execute({ login: '1234', password: 'secret' })

    expect(user.isAdmin).toBe(true)
  })

  it('registers the person in core.[User] on the first login', async () => {
    await sut.execute({ login: '1234', password: 'secret' })

    expect(usersRepository.items).toEqual([
      {
        employeeNumber: '1234',
        name: 'John Doe',
        email: 'john@example.com',
        active: true,
      },
    ])
  })

  it('never changes a person already registered', async () => {
    usersRepository.items.push({
      employeeNumber: '1234',
      name: 'John D.',
      email: null,
      active: true,
    })

    await sut.execute({ login: '1234', password: 'secret' })

    expect(usersRepository.items).toEqual([
      { employeeNumber: '1234', name: 'John D.', email: null, active: true },
    ])
  })

  it('does not register anyone when registerNewUsers is off (dev login)', async () => {
    sut = new Authenticate(authProvider, usersRepository, accessRepository, {
      registerNewUsers: false,
    })

    const { user } = await sut.execute({ login: '1234', password: 'secret' })

    expect(user.employeeNumber).toBe('1234')
    expect(usersRepository.items).toHaveLength(0)
  })

  it('rejects a person deactivated in core.[User]', async () => {
    usersRepository.items.push({
      employeeNumber: '1234',
      name: 'John Doe',
      email: null,
      active: false,
    })

    await expect(
      sut.execute({ login: '1234', password: 'secret' }),
    ).rejects.toBeInstanceOf(UserInactiveError)
  })

  it('rejects a wrong password without registering anyone', async () => {
    await expect(
      sut.execute({ login: '1234', password: 'wrong' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError)
    expect(usersRepository.items).toHaveLength(0)
  })

  it('reports when the login source is unavailable', async () => {
    authProvider.unavailable = true

    await expect(
      sut.execute({ login: '1234', password: 'secret' }),
    ).rejects.toBeInstanceOf(AuthUnavailableError)
  })
})
