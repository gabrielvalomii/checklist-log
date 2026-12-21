import { describe, expect, it } from 'vitest'
import { InvalidCredentialsError } from '../../../_errors/auth-errors/invalid-credentials-error.js'
import { MyhdAuthProvider } from '../myhd-auth-provider.js'
import { createFakeMyhdFetch } from './fake-myhd.js'

// The fake runs behind the REAL MyhdAuthProvider: if MyHD's format handling
// changes, these tests show whether the dev login still works.

const config = { url: 'https://myhd.example.com/auth-on', aplicacion: 'MX' }

describe('fake MyHD (AUTH_DEV_MODE)', () => {
  it('answers in the MyHD format', async () => {
    const fakeFetch = createFakeMyhdFetch('dev-password')

    const response = await fakeFetch(config.url, {
      method: 'POST',
      body: JSON.stringify({
        num_empleado: '1',
        password: 'dev-password',
        aplicacion: 'MX',
      }),
    })

    expect(await response.json()).toEqual({
      respuesta: 'OK',
      codigo: 200,
      num_empleado: '1',
      nombre: 'Usuário Dev 1',
      email: 'dev1@checklist.local',
    })
  })

  it('logs in any employee number with the dev password', async () => {
    const sut = new MyhdAuthProvider(
      config,
      createFakeMyhdFetch('dev-password'),
    )

    await expect(sut.authenticate('0042', 'dev-password')).resolves.toEqual({
      employeeNumber: '42',
      name: 'Usuário Dev 42',
      email: 'dev42@checklist.local',
    })
  })

  it('rejects a wrong password like MyHD', async () => {
    const sut = new MyhdAuthProvider(
      config,
      createFakeMyhdFetch('dev-password'),
    )

    await expect(sut.authenticate('1', 'wrong')).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    )
  })
})
