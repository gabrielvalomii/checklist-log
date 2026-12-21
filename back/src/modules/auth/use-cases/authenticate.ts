import { UserInactiveError } from '../../../_errors/auth-errors/user-inactive-error.js'
import type { AuthProvider } from '../../../providers/auth/auth-provider.js'
import type { AccessRepository } from '../../../repositories/access-repository.js'
import type { UsersRepository } from '../../../repositories/users-repository.js'
import { toSessionUser } from '../session-user.js'

interface AuthenticateUseCaseRequest {
  login: string
  password: string
}

interface AuthenticateOptions {
  // false only for the fake MyHD of AUTH_DEV_MODE: its made-up names
  // ("Usuário Dev 1234") must never land in the company-wide register,
  // where the first name written stays for good.
  registerNewUsers: boolean
}

// Validates the credentials with a login source and returns the session user.
// The same class serves both methods: container.ts creates one instance with
// the MyHD provider and one with the Active Directory provider. Both identify
// the person by employee number, so it is the same person either way.
//
// Any person with a valid company login may use the CheckList (as USER); ADMIN
// comes from portal.AppUserRole. Sessions (JWT, cookie) are the route's job.
export class Authenticate {
  constructor(
    private readonly authProvider: AuthProvider,
    private readonly usersRepository: UsersRepository,
    private readonly accessRepository: AccessRepository,
    private readonly options: AuthenticateOptions = { registerNewUsers: true },
  ) {}

  async execute({ login, password }: AuthenticateUseCaseRequest) {
    // 1. Throws InvalidCredentialsError / AuthUnavailableError / ...
    const identity = await this.authProvider.authenticate(login, password)

    // 2. Register and roles do not depend on each other: read them at once
    //    (each query to the remote database costs ~250 ms)
    const [registered, portalRoles] = await Promise.all([
      this.usersRepository.findByEmployeeNumber(identity.employeeNumber),
      this.accessRepository.findActiveRoles(identity.employeeNumber),
    ])

    // 3. Deactivated in the company register: the password is right, but no
    //    access
    if (registered && !registered.active) {
      throw new UserInactiveError()
    }

    // 4. First login: the person starts existing in core.[User]. Only once;
    //    an existing row is never touched.
    if (!registered && this.options.registerNewUsers) {
      await this.usersRepository.createIfMissing({
        employeeNumber: identity.employeeNumber,
        name: identity.name,
        email: identity.email,
      })
    }

    return {
      user: toSessionUser({
        employeeNumber: identity.employeeNumber,
        name: identity.name,
        portalRoles,
      }),
    }
  }
}
