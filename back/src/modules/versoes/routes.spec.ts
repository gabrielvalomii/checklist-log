import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  ADMIN,
  createTestApp,
  FRONTEND,
  USER,
} from '../../test/create-test-app.js'

// HTTP-level test: real routes, hooks, JWT and cookies over in-memory data.

let ctx: Awaited<ReturnType<typeof createTestApp>>

async function getVersoes(checklistId: number, employeeNumber?: string) {
  return ctx.app.inject({
    method: 'GET',
    url: `/checklists/${checklistId}/versoes`,
    headers: { origin: FRONTEND },
    cookies: employeeNumber ? await ctx.login(employeeNumber) : {},
  })
}

async function createVersao(checklistId: number) {
  return ctx.app.inject({
    method: 'POST',
    url: `/checklists/${checklistId}/versoes`,
    headers: { origin: FRONTEND },
    cookies: await ctx.login(ADMIN),
  })
}

describe('versoes routes', () => {
  beforeEach(async () => {
    ctx = await createTestApp()
    // Checklist 1 with its version 1, as POST /checklists leaves it
    await ctx.checklistsRepository.create({
      code: 'S-1',
      nome: 'Checklist Vida',
      linha: 'ENN1 L1',
      sectorId: 1,
    })
    await ctx.versaoRepository.create({
      checklistId: 1,
      codigo: 1,
      status: 'active',
    })
  })
  afterEach(() => ctx.app.close())

  it('lists the versions, with the newest one active', async () => {
    await createVersao(1)

    const response = await getVersoes(1, USER)

    expect(response.statusCode).toBe(200)
    expect(response.json().versoes).toEqual([
      { id: 1, checklistId: 1, codigo: 1, status: 'inactive' },
      { id: 2, checklistId: 1, codigo: 2, status: 'active' },
    ])
  })

  it('answers 401 without a session', async () => {
    const response = await getVersoes(1)

    expect(response.statusCode).toBe(401)
  })

  it('answers 404 when the checklist does not exist', async () => {
    const response = await getVersoes(999, ADMIN)

    expect(response.statusCode).toBe(404)
    expect(response.json().error.code).toBe('CHECKLIST_NOT_FOUND')
  })
})
