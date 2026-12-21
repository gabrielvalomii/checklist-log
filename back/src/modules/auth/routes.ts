import type { FastifyReply } from 'fastify'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { errorResponseSchema } from '../../shared/http/error-schemas.js'
import {
  type SessionConfig,
  sessionCookieOptions,
} from '../../shared/http/session.js'
import type { RequireAuth } from './hooks/require-auth.js'
import {
  activeDirectoryLoginBodySchema,
  meResponseSchema,
  myhdLoginBodySchema,
  sessionResponseSchema,
} from './schemas.js'
import type { SessionUser } from './session-user.js'
import type { Authenticate } from './use-cases/authenticate.js'

interface AuthRoutesOptions {
  authenticateWithMyhd: Authenticate
  authenticateWithActiveDirectory: Authenticate
  requireAuth: RequireAuth
  session: SessionConfig
  loginRateLimit: number
}

// Responses shared by both login routes
const loginResponses = {
  200: sessionResponseSchema,
  400: errorResponseSchema,
  401: errorResponseSchema,
  403: errorResponseSchema,
  429: errorResponseSchema,
  503: errorResponseSchema,
}

export const authRoutes: FastifyPluginAsyncZod<AuthRoutesOptions> = async (
  app,
  {
    authenticateWithMyhd,
    authenticateWithActiveDirectory,
    requireAuth,
    session,
    loginRateLimit,
  },
) => {
  // Login and session answers must never be cached (this plugin only)
  app.addHook('onSend', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store')
  })

  // Attempts per IP per minute (brute force on passwords)
  const rateLimit = { max: loginRateLimit, timeWindow: '1 minute' }

  // Same session for both methods: a JWT with the employee number (and the
  // name, so /auth/me does not need the directory again) in the cookie
  async function startSession(reply: FastifyReply, user: SessionUser) {
    const token = await reply.jwtSign({
      sub: user.employeeNumber,
      name: user.displayName,
    })
    reply.setCookie(session.cookieName, token, {
      ...sessionCookieOptions(session),
      maxAge: session.ttlSeconds,
    })
  }

  app.post(
    '/auth/login/myhd',
    {
      config: { rateLimit },
      schema: {
        tags: ['Auth'],
        summary: 'Log in with employee number and PIN',
        description:
          'Validates employee number + PIN/password with MyHD. The first login registers the person in core.[User] (never changes an existing row). With AUTH_DEV_MODE=true a fake MyHD answers instead: any employee number with AUTH_DEV_PASSWORD, and nothing is registered. The session is returned in an HttpOnly cookie.',
        body: myhdLoginBodySchema,
        response: loginResponses,
      },
    },
    async (request, reply) => {
      const { user } = await authenticateWithMyhd.execute({
        login: request.body.employeeNumber,
        password: request.body.password,
      })
      await startSession(reply, user)

      return { user }
    },
  )

  app.post(
    '/auth/login/ad',
    {
      config: { rateLimit },
      schema: {
        tags: ['Auth'],
        summary: 'Log in with the domain (Windows) account',
        description:
          'Validates the Windows user and password with Active Directory. The account must have an employee number (employeeID) in AD: it links the login to the same person as the MyHD login. Answers 503 while LDAP is not configured on the server.',
        body: activeDirectoryLoginBodySchema,
        response: loginResponses,
      },
    },
    async (request, reply) => {
      const { user } = await authenticateWithActiveDirectory.execute({
        login: request.body.username,
        password: request.body.password,
      })
      await startSession(reply, user)

      return { user }
    },
  )

  app.post(
    '/auth/logout',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Log out',
        description: 'Removes the session cookie.',
        response: { 204: z.null().describe('Logged out') },
      },
    },
    async (_request, reply) => {
      reply.clearCookie(session.cookieName, sessionCookieOptions(session))
      return reply.status(204).send(null)
    },
  )

  app.get(
    '/auth/me',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Auth'],
        summary: 'Logged-in user',
        description:
          'Returns the user of the session cookie, with the roles read live from the portal (USER when there is none).',
        security: [{ cookieAuth: [] }],
        response: {
          200: meResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request) => ({ user: request.user }),
  )
}
