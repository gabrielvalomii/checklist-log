import { Client, type Entry, InvalidCredentialsError } from 'ldapts'
import { AuthUnavailableError } from '../../_errors/auth-errors/auth-unavailable-error.js'
import { EmployeeNumberNotFoundError } from '../../_errors/auth-errors/employee-number-not-found-error.js'
import { InvalidCredentialsError as LoginRejectedError } from '../../_errors/auth-errors/invalid-credentials-error.js'
import { AppError } from '../../shared/errors/app-error.js'
import type { AuthenticatedIdentity, AuthProvider } from './auth-provider.js'
import { toEmail, toEmployeeNumber, toName } from './identity.js'

export type LdapTlsMode = 'none' | 'starttls' | 'ldaps'

export interface ActiveDirectoryConfig {
  url: string // ldap://dc.empresa.local:389 or ldaps://dc.empresa.local:636
  baseDn: string // where users are searched: DC=empresa,DC=local
  bindDn: string // service account that is allowed to search
  bindPassword: string
  userSearchFilter: string // {{username}} is replaced by the typed account
  tlsMode: LdapTlsMode
  tlsRejectUnauthorized: boolean
  timeoutMs?: number
}

// The subset of the ldapts Client used here (lets tests inject a fake)
export type LdapClient = Pick<Client, 'startTLS' | 'bind' | 'search' | 'unbind'>

const ATTRIBUTES = [
  'sAMAccountName',
  'displayName',
  'cn',
  'mail',
  'employeeID',
  'employeeNumber',
]

/** RFC 4515 escaping, so the username cannot change the filter (LDAP injection). */
export function escapeLdapFilterValue(value: string): string {
  return value.replace(
    /[()\\*\0]/g,
    (char) => `\\${char.charCodeAt(0).toString(16).padStart(2, '0')}`,
  )
}

/** Accepts `user`, `DOMAIN\user` or `user@domain.local` and returns `user`. */
export function toAccountName(username: string): string {
  const trimmed = username.trim()
  const afterBackslash = trimmed.slice(trimmed.lastIndexOf('\\') + 1)
  const at = afterBackslash.indexOf('@')
  return at === -1 ? afterBackslash : afterBackslash.slice(0, at)
}

function firstValue(entry: Entry, attribute: string): string | null {
  const value = entry[attribute]
  const first = Array.isArray(value) ? value[0] : value
  if (first === undefined) return null
  const text = (
    Buffer.isBuffer(first) ? first.toString('utf8') : String(first)
  ).trim()
  return text === '' ? null : text
}

// Login with the Windows (domain) account and password.
//
// Two-bind pattern: (1) bind with the service account and search the user's
// DN; (2) bind as that DN with the typed password. If the second bind works,
// the password is right.
export class ActiveDirectoryAuthProvider implements AuthProvider {
  constructor(
    private readonly config: ActiveDirectoryConfig,
    private readonly createClient: () => LdapClient = () =>
      newLdapClient(config),
  ) {}

  async authenticate(
    login: string,
    password: string,
  ): Promise<AuthenticatedIdentity> {
    const accountName = toAccountName(login)
    // An empty password would be an anonymous bind, which many directories
    // accept: it must never count as a valid login.
    if (accountName === '' || password === '') throw new LoginRejectedError()

    const serviceClient = this.createClient()
    const userClient = this.createClient()
    try {
      const entry = await this.findUser(serviceClient, accountName)
      await this.checkPassword(userClient, entry.dn, password)

      // The employee number links the account to the same CheckList user as MyHD
      const employeeNumber =
        toEmployeeNumber(firstValue(entry, 'employeeID')) ??
        toEmployeeNumber(firstValue(entry, 'employeeNumber'))
      if (employeeNumber === null) throw new EmployeeNumberNotFoundError()

      const account = firstValue(entry, 'sAMAccountName') ?? accountName
      return {
        employeeNumber,
        name: toName(
          firstValue(entry, 'displayName') ?? firstValue(entry, 'cn'),
          account,
        ),
        email: toEmail(firstValue(entry, 'mail')),
      }
    } finally {
      await Promise.all([safeUnbind(serviceClient), safeUnbind(userClient)])
    }
  }

  // (1) Service account bind + search
  private async findUser(client: LdapClient, accountName: string) {
    const filter = this.config.userSearchFilter.replaceAll(
      '{{username}}',
      escapeLdapFilterValue(accountName),
    )
    let entries: Entry[]
    try {
      await this.secure(client)
      await client.bind(this.config.bindDn, this.config.bindPassword)
      const result = await client.search(this.config.baseDn, {
        scope: 'sub',
        filter,
        sizeLimit: 2,
        attributes: ATTRIBUTES,
      })
      entries = result.searchEntries
    } catch (error) {
      if (error instanceof AppError) throw error
      throw new AuthUnavailableError()
    }

    // Zero or ambiguous matches answer exactly like a wrong password, so the
    // API never reveals which accounts exist.
    const [entry] = entries
    if (entries.length !== 1 || !entry) throw new LoginRejectedError()
    return entry
  }

  // (2) Bind as the user with the typed password
  private async checkPassword(
    client: LdapClient,
    dn: string,
    password: string,
  ) {
    try {
      await this.secure(client)
      await client.bind(dn, password)
    } catch (error) {
      if (error instanceof AppError) throw error
      if (error instanceof InvalidCredentialsError) {
        throw new LoginRejectedError()
      }
      throw new AuthUnavailableError()
    }
  }

  // StartTLS mode: encrypts the ldap:// connection before credentials are sent
  private async secure(client: LdapClient) {
    if (this.config.tlsMode !== 'starttls') return
    try {
      await client.startTLS({
        rejectUnauthorized: this.config.tlsRejectUnauthorized,
      })
    } catch {
      throw new AuthUnavailableError()
    }
  }
}

function newLdapClient(config: ActiveDirectoryConfig): Client {
  const timeout = config.timeoutMs ?? 10_000
  return new Client({
    url: config.url,
    timeout,
    connectTimeout: timeout,
    // ldapts treats ANY tlsOptions as "TLS from the first byte", even on
    // ldap://, so they are passed only for ldaps://. StartTLS gets its
    // options in secure() instead.
    ...(config.url.trim().toLowerCase().startsWith('ldaps://')
      ? { tlsOptions: { rejectUnauthorized: config.tlsRejectUnauthorized } }
      : {}),
  })
}

async function safeUnbind(client: LdapClient) {
  try {
    await client.unbind()
  } catch {
    // The connection may already be closed; nothing to clean up
  }
}
