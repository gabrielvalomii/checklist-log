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
const dados = {
  nome: 'Inspeção de EPI',
  sectorId: 1,
  tipoInspecao: 'SEMANAL',
  linha: 'ENN1 L1',
}
const body = {
  ...dados,
  titulos: [
    {
      nome: 'Cabeça',
      perguntas: [{ pergunta: 'Capacete' }, { pergunta: 'Óculos' }],
    },
    { nome: 'Mãos', perguntas: [{ pergunta: 'Luvas' }] },
  ],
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

  it('lets an ADMIN create a checklist with titles and questions in one request', async () => {
    const response = await createChecklist(ADMIN, body)

    expect(response.statusCode).toBe(201)
    expect(response.json().checklist).toEqual({ id: 1, ...dados })

    // The titles and questions were saved too
    expect(ctx.titulosRepository.items.map((t) => t.nome)).toEqual([
      'Cabeça',
      'Mãos',
    ])
    expect(ctx.perguntasRepository.items.map((p) => p.pergunta)).toEqual([
      'Capacete',
      'Óculos',
      'Luvas',
    ])
  })

  it('opens a checklist with its titles and questions in one GET', async () => {
    await createChecklist(ADMIN, body)

    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists/1',
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({
      checklist: { id: 1, ...dados },
      versao: 1,
      titulos: [
        {
          nome: 'Cabeça',
          perguntas: [{ pergunta: 'Capacete' }, { pergunta: 'Óculos' }],
        },
        { nome: 'Mãos', perguntas: [{ pergunta: 'Luvas' }] },
      ],
    })
  })

  it.each([
    ['no title', { ...dados, titulos: [] }],
    [
      'a title without questions',
      { ...dados, titulos: [{ nome: 'A', perguntas: [] }] },
    ],
    [
      'a blank title',
      { ...dados, titulos: [{ nome: ' ', perguntas: [{ pergunta: 'X' }] }] },
    ],
    [
      'a blank question',
      { ...dados, titulos: [{ nome: 'A', perguntas: [{ pergunta: ' ' }] }] },
    ],
  ])('refuses %s with 400', async (_, payload) => {
    const response = await createChecklist(ADMIN, payload)

    expect(response.statusCode).toBe(400)
    expect(ctx.checklistsRepository.items).toHaveLength(0)
  })

  it('refuses a USER with 403', async () => {
    const response = await createChecklist(USER, body)

    expect(response.statusCode).toBe(403)
    expect(response.json().error.code).toBe('ADMIN_ONLY')
  })

  it('refuses a sector that does not exist with 404', async () => {
    const response = await createChecklist(ADMIN, { ...body, sectorId: 999 })

    expect(response.statusCode).toBe(404)
    expect(response.json().error.code).toBe('SECTOR_NOT_FOUND')
  })

  it('validates the body', async () => {
    const response = await createChecklist(ADMIN, { nome: '', sectorId: 1 })

    expect(response.statusCode).toBe(400)
  })

  it('refuses an unknown inspection type with 400', async () => {
    const response = await createChecklist(ADMIN, {
      ...body,
      tipoInspecao: 'DIARIO',
    })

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

  it('gets one checklist by id for any logged-in person', async () => {
    await createChecklist(ADMIN, body)

    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists/1',
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(200)
    expect(response.json().checklist).toEqual({ id: 1, ...dados })
  })

  it('answers 404 for a checklist that does not exist', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists/999',
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(404)
    expect(response.json().error.code).toBe('CHECKLIST_NOT_FOUND')
  })

  it('edits in place, then creates version 2 after someone answered', async () => {
    await createChecklist(ADMIN, body)
    const editar = async () =>
      ctx.app.inject({
        method: 'PUT',
        url: '/checklists/1',
        headers: { origin: FRONTEND },
        cookies: await ctx.login(ADMIN),
        payload: body,
      })

    // Nobody answered: same version
    const primeira = await editar()
    expect(primeira.statusCode).toBe(200)
    expect(primeira.json()).toMatchObject({ versao: 1, versaoNova: false })

    // Someone answers version 1
    await ctx.execucoesRepository.create({
      checklistId: 1,
      versao: 1,
      inspetorResponsavel: 'João',
      employeeNumber: '1002',
      respostas: [],
    })

    // Now the edit creates version 2
    const segunda = await editar()
    expect(segunda.json()).toMatchObject({ versao: 2, versaoNova: true })
  })

  it('refuses a USER editing with 403', async () => {
    await createChecklist(ADMIN, body)

    const response = await ctx.app.inject({
      method: 'PUT',
      url: '/checklists/1',
      headers: { origin: FRONTEND },
      cookies: await ctx.login(USER),
      payload: body,
    })

    expect(response.statusCode).toBe(403)
  })

  it('requires a session', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists?sectorId=1',
    })

    expect(response.statusCode).toBe(401)
  })
})