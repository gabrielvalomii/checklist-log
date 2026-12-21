import { AuthUnavailableError } from '../../../_errors/auth-errors/auth-unavailable-error.js'
import { InvalidCredentialsError } from '../../../_errors/auth-errors/invalid-credentials-error.js'
import type { AuthenticatedIdentity, AuthProvider } from '../auth-provider.js'

interface FakeAccount extends AuthenticatedIdentity {
  login: string
  password: string
}

// Fake login source for unit tests: no network, accounts live in an array.
export class FakeAuthProvider implements AuthProvider {
  public accounts: FakeAccount[] = []
  public unavailable = false

  async authenticate(login: string, password: string) {
    if (this.unavailable) throw new AuthUnavailableError()

    const account = this.accounts.find(
      (a) => a.login === login && a.password === password,
    )
    if (!account) throw new InvalidCredentialsError()

    const { login: _login, password: _password, ...identity } = account
    return identity
  }
}
