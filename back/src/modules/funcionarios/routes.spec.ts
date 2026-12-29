import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ADMIN, createTestApp, USER } from '../../test/create-test-app.js'

let ctx: Awaited<ReturnType<typeof createTestApp>>

describe('funcionarios routes', () => {
  beforeEach(async () => {
    ctx = await createTestApp()
  })
  afterEach(() => ctx.app.close())

  it('returns the name and job title of the logged-in person', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/funcionarios/me',
      cookies: await ctx.login(ADMIN),
    })

    expect(response.statusCode).toBe(200)
    expect(response.json().funcionario).toEqual({
      employeeNumber: ADMIN,
      nome: 'Ana Paula Ribeiro',
      cargo: 'Engenheira de Segurança',
    })
  })

  it('returns the login name for someone missing from the table', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/funcionarios/me',
      cookies: await ctx.login(USER),
    })

    expect(response.json().funcionario).toEqual({
      employeeNumber: USER,
      nome: 'Bruno User',
      cargo: null,
    })
  })

  it('requires a session', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/funcionarios/me',
    })

    expect(response.statusCode).toBe(401)
  })
})
