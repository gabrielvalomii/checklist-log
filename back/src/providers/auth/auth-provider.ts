// Who the login source says the person is, after the password was accepted.
// employeeNumber is what links both login methods to the same person: it is
// the key of core.[User] and the identity_key of portal.AppUserRole.
export interface AuthenticatedIdentity {
  employeeNumber: string // digits, no leading zeros (see identity.ts)
  name: string
  email: string | null
}

// Validates credentials against an external login source. The use case only
// knows this interface; container.ts picks the implementation:
// - MyhdAuthProvider: login = employee number, password = PIN/password
// - ActiveDirectoryAuthProvider: login = Windows user, password = Windows password
export interface AuthProvider {
  /**
   * Resolves with the identity when the credentials are valid.
   * Rejects with InvalidCredentialsError (wrong login or password),
   * AuthUnavailableError (login source down) or another AppError when the
   * account cannot be used in the CheckList.
   */
  authenticate(login: string, password: string): Promise<AuthenticatedIdentity>
}
