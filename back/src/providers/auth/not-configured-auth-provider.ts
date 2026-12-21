import { AuthMethodNotConfiguredError } from '../../_errors/auth-errors/auth-method-not-configured-error.js'
import type { AuthProvider } from './auth-provider.js'

// Used by container.ts when a login method has no configuration on this
// server: the route exists, but every attempt answers 503.
export class NotConfiguredAuthProvider implements AuthProvider {
  async authenticate(): Promise<never> {
    throw new AuthMethodNotConfiguredError()
  }
}
