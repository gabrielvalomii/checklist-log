import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createTestApp, FRONTEND, USER } from '../../test/create-test-app.js'

// HTTP-level test: real routes, hooks, JWT and cookies over in-memory data.

let ctx: Awaited<ReturnType<typeof createTestApp>>

describe('sectors routes', () => {
  beforeEach(async () => {
    ctx = await createTestApp()
  })
  afterEach(() => ctx.app.close())

  it('lists the sectors to any logged-in person', async () => {
    ctx.sectorsRepository.create({ plantId: 1, nome: 'Segurança' })
    ctx.sectorsRepository.create({ plantId: 1, nome: 'Qualidade' })

    const response = await ctx.app.inject({
      method: 'GET',
      url: '/sectors',
      headers: { origin: FRONTEND },
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({
      sectors: [
        { id: 1, plantId: 1, nome: 'Segurança' },
        { id: 2, plantId: 1, nome: 'Qualidade' },
      ],
    })
  })

  it('answers 401 without a session', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/sectors',
      headers: { origin: FRONTEND },
    })

    expect(response.statusCode).toBe(401)
  })
})
