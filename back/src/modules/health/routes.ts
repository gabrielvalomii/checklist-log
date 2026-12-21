import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { DatabaseUnavailableError } from '../../_errors/health-errors/database-unavailable-error.js'
import { errorResponseSchema } from '../../shared/http/error-schemas.js'

interface HealthRoutesOptions {
  // SELECT 1 on the database (server.ts passes the real one, tests a fake)
  checkDatabase: () => Promise<void>
}

const okSchema = z.object({ status: z.literal('ok') })

// For Azure App Service, load balancers and monitoring. Public, no data.
export const healthRoutes: FastifyPluginAsyncZod<HealthRoutesOptions> = async (
  app,
  { checkDatabase },
) => {
  app.get(
    '/health',
    {
      schema: {
        tags: ['Health'],
        summary: 'Liveness: the process is up',
        description: 'Does not touch the database. Public.',
        response: { 200: okSchema },
      },
    },
    async () => ({ status: 'ok' as const }),
  )

  app.get(
    '/health/ready',
    {
      schema: {
        tags: ['Health'],
        summary: 'Readiness: the database answers',
        description:
          'Runs SELECT 1 on the database. 503 DATABASE_UNAVAILABLE when it does not answer. Public.',
        response: { 200: okSchema, 503: errorResponseSchema },
      },
    },
    async (request) => {
      try {
        await checkDatabase()
      } catch (error) {
        request.log.error({ err: error }, 'Database health check failed')
        throw new DatabaseUnavailableError()
      }
      return { status: 'ok' as const }
    },
  )
}
