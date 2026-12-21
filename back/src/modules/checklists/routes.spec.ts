import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  ADMIN,
  createTestApp,
  FRONTEND,
  USER,
} from '../../test/create-test-app.js'

// HTTP-level test: real routes, hooks, JWT and cookies over in-memory data.

let ctx: Awaited<ReturnType<typeof createTestApp>>

// Valid body: sector 1 (Segurança) is created in beforeEach
const body = {
  code: 'S-1',
  nome: 'Checklist Vida',
  linha: 'ENN1 L1',
  sectorId: 1,
}

async function createChecklist(
  employeeNumber: string,
  payload: Record<string, unknown>,
) {
  return ctx.app.inject({
    method: 'POST',
    url: '/checklists',
    headers: { origin: FRONTEND },
    cookies: await ctx.login(employeeNumber),
    payload,
  })
}

describe('checklists routes', () => {
  beforeEach(async () => {
    ctx = await createTestApp()
    ctx.sectorsRepository.create({ plantId: 1, nome: 'Segurança' })
  })
  afterEach(() => ctx.app.close())

  it('lets an ADMIN create a checklist', async () => {
    const response = await createChecklist(ADMIN, body)

    expect(response.statusCode).toBe(201)
    expect(response.json().checklist).toEqual({ id: 1, ...body })
    expect(response.json().versao).toEqual({
      id: 1,
      checklistId: 1,
      codigo: '1.0',
      status: 'active',
    })
  })

  it('refuses a USER with 403', async () => {
    const response = await createChecklist(USER, body)

    expect(response.statusCode).toBe(403)
    expect(response.json().error.code).toBe('ADMIN_ONLY')
  })

  it('refuses a repeated code with 409', async () => {
    await createChecklist(ADMIN, body)
    const response = await createChecklist(ADMIN, { ...body, nome: 'Outro' })

    expect(response.statusCode).toBe(409)
    expect(response.json().error.code).toBe('CHECKLIST_CODE_ALREADY_EXISTS')
  })

  it('refuses a sector that does not exist with 404', async () => {
    const response = await createChecklist(ADMIN, { ...body, sectorId: 999 })

    expect(response.statusCode).toBe(404)
    expect(response.json().error.code).toBe('SECTOR_NOT_FOUND')
  })

  it('validates the body', async () => {
    const response = await createChecklist(ADMIN, { code: '', nome: 'x' })

    expect(response.statusCode).toBe(400)
  })

  it('lists the checklists of a sector for any logged-in person', async () => {
    await createChecklist(ADMIN, body)

    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists?sectorId=1',
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(200)
    expect(response.json().checklists).toHaveLength(1)
  })

  it('requires the sectorId in the URL', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists',
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(400)
  })

  it('requires a session', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists?sectorId=1',
    })

    expect(response.statusCode).toBe(401)
  })
})
