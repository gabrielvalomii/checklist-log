import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createTestApp } from '../../test/create-test-app.js'

// The frontend is built from this document (Scalar at /docs): if a schema
// cannot be turned into OpenAPI, this fails before the frontend finds out.

let ctx: Awaited<ReturnType<typeof createTestApp>>

describe('OpenAPI document', () => {
  beforeEach(async () => {
    ctx = await createTestApp({ docsEnabled: true })
  })
  afterEach(() => ctx.app.close())

  it('describes the health, auth and plants routes', async () => {
    const response = await ctx.app.inject({ url: '/docs/openapi.json' })

    expect(response.statusCode).toBe(200)
    const { paths, components } = response.json()

    expect(Object.keys(paths['/health'])).toEqual(['get'])
    expect(Object.keys(paths['/health/ready'])).toEqual(['get'])
    expect(Object.keys(paths['/auth/login/myhd'])).toEqual(['post'])
    expect(Object.keys(paths['/auth/login/ad'])).toEqual(['post'])
    expect(Object.keys(paths['/auth/me'])).toEqual(['get'])
    expect(Object.keys(paths['/plants'])).toEqual(['get'])
    expect(components.schemas.SessionUser).toBeDefined()
    expect(components.securitySchemes.cookieAuth).toBeDefined()
  })
})
