import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthUnavailableError } from '../../_errors/auth-errors/auth-unavailable-error.js'
import { InvalidCredentialsError } from '../../_errors/auth-errors/invalid-credentials-error.js'
import { MyhdAuthProvider } from './myhd-auth-provider.js'

const sut = new MyhdAuthProvider({
  url: 'https://myhd.test/auth-on',
  aplicacion: 'MX',
})

// Replaces the global fetch so no request leaves the machine
function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => Response.json(body, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('MyhdAuthProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the identity when MyHD accepts the credentials', async () => {
    const fetchMock = mockFetch(200, {
      respuesta: 'OK',
      codigo: 200,
      num_empleado: '1234',
      nombre: ' John Doe ',
      email: 'John@Example.com',
    })

    await expect(sut.authenticate('1234', 'secret')).resolves.toEqual({
      employeeNumber: '1234',
      name: 'John Doe',
      email: 'john@example.com',
    })

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body))).toEqual({
      num_empleado: '1234',
      password: 'secret',
      aplicacion: 'MX',
    })
  })

  it('stores a null email when MyHD sends an invalid one', async () => {
    mockFetch(200, { respuesta: 'OK', codigo: 200, nombre: 'Jane', email: '' })

    await expect(sut.authenticate('99', 'secret')).resolves.toMatchObject({
      email: null,
    })
  })

  it('rejects when MyHD does not answer OK / 200', async () => {
    mockFetch(200, { respuesta: 'ERROR', codigo: 401 })

    await expect(sut.authenticate('1234', 'wrong')).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    )
  })

  it('rejects an empty password without calling MyHD', async () => {
    const fetchMock = mockFetch(200, { respuesta: 'OK', codigo: 200 })

    await expect(sut.authenticate('1234', '')).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects a login that is not an employee number without calling MyHD', async () => {
    const fetchMock = mockFetch(200, { respuesta: 'OK', codigo: 200 })

    await expect(sut.authenticate('john.doe', 'secret')).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects an employee number that does not fit core.[User] (7+ digits)', async () => {
    const fetchMock = mockFetch(200, { respuesta: 'OK', codigo: 200 })

    await expect(sut.authenticate('1234567', 'secret')).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('reports unavailable when MyHD returns a server error', async () => {
    mockFetch(500, {})

    await expect(sut.authenticate('1234', 'secret')).rejects.toBeInstanceOf(
      AuthUnavailableError,
    )
  })

  it('reports unavailable when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed')
      }),
    )

    await expect(sut.authenticate('1234', 'secret')).rejects.toBeInstanceOf(
      AuthUnavailableError,
    )
  })
})
