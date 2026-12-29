import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  ADMIN,
  createTestApp,
  FRONTEND,
  USER,
} from '../../test/create-test-app.js'

// HTTP-level test: real routes, hooks, JWT and cookies over in-memory data.

let ctx: Awaited<ReturnType<typeof createTestApp>>

// Checklist 1, version 1: Cabeça (perguntas 1 and 2) and Mãos (pergunta 3)
const body = {
  respostas: [
    { perguntaId: 1, resposta: 'Conforme' },
    { perguntaId: 2, resposta: 'Não conforme', observacao: 'Óculos riscado' },
    { perguntaId: 3, resposta: 'Não aplicável' },
  ],
}

async function responder(
  employeeNumber: string,
  payload: Record<string, unknown>,
  checklistId = 1,
) {
  return ctx.app.inject({
    method: 'POST',
    url: `/checklists/${checklistId}/execucoes`,
    headers: { origin: FRONTEND },
    cookies: await ctx.login(employeeNumber),
    payload,
  })
}

describe('execucoes routes', () => {
  beforeEach(async () => {
    ctx = await createTestApp()
    await ctx.checklistsRepository.create({
      nome: 'Inspeção de EPI',
      sectorId: 1,
      tipoInspecao: 'SEMANAL',
      linha: 'ENN1 L1',
      titulos: [
        {
          nome: 'Cabeça',
          perguntas: [
            { pergunta: 'Capacete', descricao: null },
            { pergunta: 'Óculos', descricao: null },
          ],
        },
        { nome: 'Mãos', perguntas: [{ pergunta: 'Luvas', descricao: null }] },
      ],
    })
  })
  afterEach(() => ctx.app.close())

  it('lets any logged-in person answer (a USER too)', async () => {
    const response = await responder(USER, body)

    expect(response.statusCode).toBe(201)
    expect(response.json().execucao).toMatchObject({
      id: 1,
      checklistId: 1,
      versao: 1,
      // 1002 is not in the employees table: the login name
      inspetorResponsavel: 'Bruno User',
      cargoCrea: null,
    })
    expect(ctx.respostasRepository.items).toHaveLength(3)
  })

  it('fills the inspector from the employees table, ignoring the body', async () => {
    const response = await responder(ADMIN, {
      ...body,
      inspetorResponsavel: 'Outro nome',
      cargoCrea: 'Outro cargo',
    })

    expect(response.statusCode).toBe(201)
    expect(response.json().execucao).toMatchObject({
      inspetorResponsavel: 'Ana Paula Ribeiro',
      cargoCrea: 'Engenheira de Segurança',
    })
  })

  it('refuses a missing question with 400', async () => {
    const response = await responder(ADMIN, {
      ...body,
      respostas: body.respostas.slice(0, 2),
    })

    expect(response.statusCode).toBe(400)
    expect(response.json().error.code).toBe('RESPOSTAS_INVALIDAS')
  })

  it.each([
    [
      'an answer that is not Conforme, Não conforme or Não aplicável',
      { ...body, respostas: [{ perguntaId: 1, resposta: 'X' }] },
    ],
    ['no answer', { ...body, respostas: [] }],
  ])('refuses %s with 400', async (_, payload) => {
    const response = await responder(ADMIN, payload)

    expect(response.statusCode).toBe(400)
    expect(ctx.execucoesRepository.items).toHaveLength(0)
  })

  it('refuses a checklist that does not exist with 404', async () => {
    const response = await responder(ADMIN, body, 999)

    expect(response.statusCode).toBe(404)
  })

  it('lists the history and opens one execution with its answers', async () => {
    await responder(USER, body)

    const lista = await ctx.app.inject({
      method: 'GET',
      url: '/checklists/1/execucoes',
      cookies: await ctx.login(USER),
    })
    expect(lista.statusCode).toBe(200)
    expect(lista.json().execucoes).toHaveLength(1)

    const uma = await ctx.app.inject({
      method: 'GET',
      url: '/execucoes/1',
      cookies: await ctx.login(USER),
    })
    expect(uma.statusCode).toBe(200)
    expect(uma.json().respostas[1]).toMatchObject({
      titulo: 'Cabeça',
      pergunta: 'Óculos',
      resposta: 'Não conforme',
      observacao: 'Óculos riscado',
    })
  })

  it('saves the employee number of the session, not one from the body', async () => {
    await responder(USER, { ...body, employeeNumber: '9999' })

    expect(ctx.execucoesRepository.items[0]?.employeeNumber).toBe(USER)
  })

  it('lists only the executions of the logged-in person', async () => {
    await responder(USER, body)
    await responder(ADMIN, body)
    await responder(USER, body)

    const doUser = await ctx.app.inject({
      method: 'GET',
      url: '/execucoes',
      cookies: await ctx.login(USER),
    })
    expect(doUser.statusCode).toBe(200)
    expect(doUser.json().execucoes.map((e: { id: number }) => e.id)).toEqual([
      3, 1,
    ])

    const doAdmin = await ctx.app.inject({
      method: 'GET',
      url: '/execucoes',
      cookies: await ctx.login(ADMIN),
    })
    expect(doAdmin.json().execucoes.map((e: { id: number }) => e.id)).toEqual([
      2,
    ])
  })

  it('requires a session to list my executions', async () => {
    const response = await ctx.app.inject({ method: 'GET', url: '/execucoes' })

    expect(response.statusCode).toBe(401)
  })

  it('answers 404 for an execution that does not exist', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/execucoes/999',
      cookies: await ctx.login(USER),
    })

    expect(response.statusCode).toBe(404)
    expect(response.json().error.code).toBe('EXECUCAO_NOT_FOUND')
  })

  it('requires a session', async () => {
    const response = await ctx.app.inject({
      method: 'GET',
      url: '/checklists/1/execucoes',
    })

    expect(response.statusCode).toBe(401)
  })
})
