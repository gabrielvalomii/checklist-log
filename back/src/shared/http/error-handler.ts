import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import {
  hasZodFastifySchemaValidationErrors,
  isResponseSerializationError,
} from 'fastify-type-provider-zod'
import { ZodError } from 'zod'
import { AppError } from '../errors/app-error.js'
import type { ErrorResponse } from './error-schemas.js'

export function notFoundHandler(request: FastifyRequest, reply: FastifyReply) {
  const body: ErrorResponse = {
    error: {
      code: 'NOT_FOUND',
      message: `Route ${request.method} ${request.url} not found.`,
    },
  }
  return reply.status(404).send(body)
}

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (hasZodFastifySchemaValidationErrors(error)) {
    const body: ErrorResponse = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The request is invalid.',
        details: error.validation.map((issue) => ({
          path: issue.instancePath || `/${error.validationContext ?? ''}`,
          message: issue.message ?? 'Invalid value',
        })),
      },
    }
    return reply.status(400).send(body)
  }

  // Validação feita na mão na rota: schema.parse(request.body)
  if (error instanceof ZodError) {
    const body: ErrorResponse = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The request is invalid.',
        details: error.issues.map((issue) => ({
          path: `/${issue.path.join('/')}`,
          message: issue.message,
        })),
      },
    }
    return reply.status(400).send(body)
  }

  if (error instanceof AppError) {
    const body: ErrorResponse = {
      error: { code: error.code, message: error.message },
    }
    return reply.status(error.statusCode).send(body)
  }

  if (isResponseSerializationError(error)) {
    request.log.error(
      { err: error, route: request.routeOptions.url },
      'Response does not match its schema',
    )
  } else if (
    typeof error.statusCode === 'number' &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  ) {
    // Fastify's own client errors (malformed JSON, payload too large, ...).
    const body: ErrorResponse = {
      error: { code: error.code ?? 'BAD_REQUEST', message: error.message },
    }
    return reply.status(error.statusCode).send(body)
  } else {
    request.log.error(
      { err: error, route: request.routeOptions.url },
      'Unhandled error',
    )
  }

  const body: ErrorResponse = {
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
  }
  return reply.status(500).send(body)
}
