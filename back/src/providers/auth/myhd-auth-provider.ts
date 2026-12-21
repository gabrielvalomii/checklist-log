import { z } from 'zod'
import { AuthUnavailableError } from '../../_errors/auth-errors/auth-unavailable-error.js'
import { InvalidCredentialsError } from '../../_errors/auth-errors/invalid-credentials-error.js'
import type { AuthenticatedIdentity, AuthProvider } from './auth-provider.js'
import { toEmail, toEmployeeNumber, toName } from './identity.js'

export interface MyhdConfig {
  url: string
  aplicacion: string
  timeoutMs?: number
}

// The part of fetch used here. Injectable so local development can answer
// with a fake MyHD (see dev/fake-myhd.ts) instead of the company API.
export type MyhdFetch = (url: string, init: RequestInit) => Promise<Response>

// Only the fields used here. MyHD answers `respuesta: 'OK'` and `codigo: 200`
// when the credentials are valid; anything else is a rejected login.
const myhdResponseSchema = z.object({
  respuesta: z.unknown(),
  codigo: z.unknown(),
  nombre: z.unknown().optional(),
  email: z.unknown().optional(),
})

// Login with employee number + PIN/password.
export class MyhdAuthProvider implements AuthProvider {
  constructor(
    private readonly config: MyhdConfig,
    // Looks up the global fetch on each call (tests stub it)
    private readonly fetchMyhd: MyhdFetch = (url, init) => fetch(url, init),
  ) {}

  async authenticate(
    login: string,
    password: string,
  ): Promise<AuthenticatedIdentity> {
    const employeeNumber = toEmployeeNumber(login)
    if (employeeNumber === null || password === '') {
      throw new InvalidCredentialsError()
    }

    let response: Response
    try {
      response = await this.fetchMyhd(this.config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          num_empleado: login.trim(),
          password,
          aplicacion: this.config.aplicacion,
        }),
        signal: AbortSignal.timeout(this.config.timeoutMs ?? 10_000),
      })
    } catch {
      // Network error or timeout
      throw new AuthUnavailableError()
    }

    if (response.status >= 500) throw new AuthUnavailableError()

    const body = myhdResponseSchema.safeParse(
      await response.json().catch(() => null),
    )
    if (
      !body.success ||
      body.data.respuesta !== 'OK' ||
      Number(body.data.codigo) !== 200
    ) {
      throw new InvalidCredentialsError()
    }

    return {
      // Normalized ("0123" → "123"): the key of core.[User]
      employeeNumber,
      name: toName(body.data.nombre, employeeNumber),
      email: toEmail(body.data.email),
    }
  }
}
