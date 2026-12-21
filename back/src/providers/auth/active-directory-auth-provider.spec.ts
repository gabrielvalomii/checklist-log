import { type Entry, InvalidCredentialsError } from 'ldapts'
import { describe, expect, it } from 'vitest'
import { AuthUnavailableError } from '../../_errors/auth-errors/auth-unavailable-error.js'
import { EmployeeNumberNotFoundError } from '../../_errors/auth-errors/employee-number-not-found-error.js'
import { InvalidCredentialsError as LoginRejectedError } from '../../_errors/auth-errors/invalid-credentials-error.js'
import {
  ActiveDirectoryAuthProvider,
  type ActiveDirectoryConfig,
  escapeLdapFilterValue,
  type LdapClient,
  toAccountName,
} from './active-directory-auth-provider.js'

const config: ActiveDirectoryConfig = {
  url: 'ldap://dc.example.local:389',
  baseDn: 'DC=example,DC=local',
  bindDn: 'CN=svc,DC=example,DC=local',
  bindPassword: 'svc-secret',
  userSearchFilter: '(&(objectClass=user)(sAMAccountName={{username}}))',
  tlsMode: 'none',
  tlsRejectUnauthorized: true,
}

const johnEntry: Entry = {
  dn: 'CN=John Doe,OU=Users,DC=example,DC=local',
  sAMAccountName: 'jdoe',
  displayName: 'John Doe',
  mail: 'John.Doe@Example.com',
  employeeID: '001234',
}

// Fake directory: one account "jdoe" with password "secret". Records every
// call, so the tests can check the order of the two binds.
function fakeDirectory({
  entries = [johnEntry],
  serviceDown = false,
}: {
  entries?: Entry[]
  serviceDown?: boolean
} = {}) {
  const calls: string[] = []
  const filters: string[] = []
  let created = 0

  const createClient = (): LdapClient => {
    const name = created++ === 0 ? 'service' : 'user'
    return {
      startTLS: async () => {
        calls.push(`${name}:startTLS`)
      },
      bind: async (dn, password) => {
        calls.push(`${name}:bind`)
        if (serviceDown) throw new Error('ECONNREFUSED')
        if (dn === config.bindDn) return
        if (dn === johnEntry.dn && password === 'secret') return
        throw new InvalidCredentialsError('Invalid credentials')
      },
      search: async (_baseDn, options) => {
        calls.push(`${name}:search`)
        filters.push(String(options?.filter))
        return { searchEntries: entries, searchReferences: [] }
      },
      unbind: async () => {},
    } as LdapClient
  }

  return { calls, filters, createClient }
}

describe('ActiveDirectoryAuthProvider', () => {
  it('returns the identity with the employee number from AD', async () => {
    const { createClient } = fakeDirectory()
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await expect(sut.authenticate('jdoe', 'secret')).resolves.toEqual({
      employeeNumber: '1234', // "001234" in AD
      name: 'John Doe',
      email: 'john.doe@example.com',
    })
  })

  it('binds as the service account, searches, then binds as the user', async () => {
    const { calls, createClient } = fakeDirectory()
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await sut.authenticate('jdoe', 'secret')

    expect(calls).toEqual(['service:bind', 'service:search', 'user:bind'])
  })

  it('runs StartTLS before each bind in starttls mode', async () => {
    const { calls, createClient } = fakeDirectory()
    const sut = new ActiveDirectoryAuthProvider(
      { ...config, tlsMode: 'starttls' },
      createClient,
    )

    await sut.authenticate('jdoe', 'secret')

    expect(calls).toEqual([
      'service:startTLS',
      'service:bind',
      'service:search',
      'user:startTLS',
      'user:bind',
    ])
  })

  it('accepts DOMAIN\\user and user@domain', async () => {
    const { filters, createClient } = fakeDirectory()
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await sut.authenticate('EXAMPLE\\jdoe', 'secret')

    expect(filters[0]).toBe('(&(objectClass=user)(sAMAccountName=jdoe))')
    expect(toAccountName('jdoe@example.local')).toBe('jdoe')
  })

  it('escapes the username in the search filter (LDAP injection)', () => {
    expect(escapeLdapFilterValue('*)(cn=*')).toBe('\\2a\\29\\28cn=\\2a')
  })

  it('rejects a wrong password', async () => {
    const { createClient } = fakeDirectory()
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await expect(sut.authenticate('jdoe', 'wrong')).rejects.toBeInstanceOf(
      LoginRejectedError,
    )
  })

  it('rejects an unknown account like a wrong password', async () => {
    const { createClient } = fakeDirectory({ entries: [] })
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await expect(sut.authenticate('nobody', 'secret')).rejects.toBeInstanceOf(
      LoginRejectedError,
    )
  })

  it('rejects an empty password without touching the directory', async () => {
    const { calls, createClient } = fakeDirectory()
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await expect(sut.authenticate('jdoe', '')).rejects.toBeInstanceOf(
      LoginRejectedError,
    )
    expect(calls).toEqual([])
  })

  it('rejects an account without employee number in AD', async () => {
    const { employeeID: _employeeID, ...withoutNumber } = johnEntry
    const { createClient } = fakeDirectory({ entries: [withoutNumber] })
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await expect(sut.authenticate('jdoe', 'secret')).rejects.toBeInstanceOf(
      EmployeeNumberNotFoundError,
    )
  })

  it('reports unavailable when the directory cannot be reached', async () => {
    const { createClient } = fakeDirectory({ serviceDown: true })
    const sut = new ActiveDirectoryAuthProvider(config, createClient)

    await expect(sut.authenticate('jdoe', 'secret')).rejects.toBeInstanceOf(
      AuthUnavailableError,
    )
  })
})
