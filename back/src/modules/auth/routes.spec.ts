import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  ADMIN,
  COOKIE,
  createTestApp,
  FRONTEND,
  PASSWORD,
  USER,
} from '../../test/create-test-app.js'

// HTTP-level test: real routes, hooks, JWT and cookies; in-memory data and
// fake MyHD / Active Directory instead of SQL Server and the company APIs.

let ctx: Awaited<ReturnType<typeof createTestApp>>

function loginMyhd(employeeNumber: string, password = PASSWORD) {
  return ctx.app.inject({
    method: 'POST',
    url: '/auth/login/myhd',
    headers: { origin: FRONTEND },
    payload: { employeeNumber, password },
  })
}

function loginAd(username: string, password = PASSWORD) {
  return ctx.app.inject({
    method: 'POST',
    url: '/auth/login/ad',
    headers: { origin: FRONTEND },
    payload: { username, password },
  })
}

describe('auth routes', () => {
  beforeEach(async () => {
    ctx = await createTestApp({ docsEnabled: true })
  })
  afterEach(() => ctx.app.close())

  it('logs in with MyHD and sets an HttpOnly session cookie', async () => {
    const response = await loginMyhd(ADMIN)

    expect(response.statusCode).toBe(200)
    expect(response.json().user).toEqual({
      employeeNumber: ADMIN,
      displayName: 'Ana Admin',
      roles: ['ADMIN'],
      isAdmin: true,
    })
    const cookie = response.cookies.find((c) => c.name === COOKIE)
    expect(cookie?.httpOnly).toBe(true)
    expect(response.headers['cache-control']).toBe('no-store')
  })

  it('logs in with the domain account as the same person', async () => {
    const response = await loginAd('bruno')

    expect(response.statusCode).toBe(200)
    expect(response.json().user).toMatchObject({
      employeeNumber: USER,
      roles: ['USER'],
    })
  })

  it('registers the person in core.[User] only once', async () => {
    await loginMyhd(USER)
    await loginAd('bruno')

    expect(ctx.usersRepository.items).toEqual([
      {
        employeeNumber: USER,
        name: 'Bruno User',
        email: null,
        active: true,
      },
    ])
  })

  it('refuses wrong credentials with the same message', async () => {
    const response = await loginMyhd(USER, 'wrong')

    expect(response.statusCode).toBe(401)
    expect(response.json().error.code).toBe('INVALID_CREDENTIALS')
  })

  it('refuses a person deactivated in core.[User]', async () => {
    ctx.usersRepository.items.push({
      employeeNumber: USER,
      name: 'Bruno User',
      email: null,
      active: false,
    })

    const response = await loginMyhd(USER)

    expect(response.statusCode).toBe(403)
    expect(response.json().error.code).toBe('USER_INACTIVE')
  })

  it('validates the MyHD body', async () => {
    const response = await loginMyhd('abc')

    expect(response.statusCode).toBe(400)
  })

  it('returns the logged-in user on /auth/me', async () => {
    const cookies = await ctx.login(USER)

    const response = await ctx.app.inject({ url: '/auth/me', cookies })

    expect(response.statusCode).toBe(200)
    expect(response.json().user).toEqual({
      employeeNumber: USER,
      displayName: 'Bruno User',
      roles: ['USER'],
      isAdmin: false,
    })
  })

  it('applies a removed ADMIN role on the next request', async () => {
    const cookies = await ctx.login(ADMIN)
    for (const grant of ctx.accessRepository.items) grant.active = false

    const response = await ctx.app.inject({ url: '/auth/me', cookies })

    expect(response.statusCode).toBe(200)
    expect(response.json().user.isAdmin).toBe(false)
  })

  it('protects the routes that need a session', async () => {
    const anonymous = await ctx.app.inject({ url: '/plants' })
    expect(anonymous.statusCode).toBe(401)

    const cookies = await ctx.login(USER)
    const response = await ctx.app.inject({ url: '/plants', cookies })

    expect(response.statusCode).toBe(200)
    expect(response.json().plants[0].name).toBe('Campo Largo')
  })

  it('removes the cookie on logout', async () => {
    const response = await ctx.app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: { origin: FRONTEND },
    })

    expect(response.statusCode).toBe(204)
    const cookie = response.cookies.find((c) => c.name === COOKIE)
    expect(cookie?.value).toBe('')
  })

  it('blocks writes from an origin that is not the frontend', async () => {
    const response = await ctx.app.inject({
      method: 'POST',
      url: '/auth/login/myhd',
      headers: { origin: 'https://evil.example.com' },
      payload: { employeeNumber: ADMIN, password: PASSWORD },
    })

    expect(response.statusCode).toBe(403)
    expect(response.json().error.code).toBe('ORIGIN_NOT_ALLOWED')
  })

  it('no longer exposes the login without password', async () => {
    const response = await ctx.app.inject({
      method: 'POST',
      url: '/auth/dev-login',
      headers: { origin: FRONTEND },
      payload: { employeeNumber: ADMIN },
    })

    expect(response.statusCode).toBe(404)
  })

  it('answers the health checks without a session', async () => {
    expect((await ctx.app.inject({ url: '/health' })).statusCode).toBe(200)
    expect((await ctx.app.inject({ url: '/health/ready' })).statusCode).toBe(
      200,
    )
  })
})
