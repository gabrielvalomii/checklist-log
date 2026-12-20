// Base class for domain errors. Each error lives in its own file under
// src/_errors/<module>-errors/ and extends this class; the central error
// handler turns them into HTTP responses, so use cases never deal with HTTP.
export abstract class AppError extends Error {
  abstract readonly statusCode: number
  abstract readonly code: string

  constructor(message: string) {
    super(message)
    this.name = new.target.name
  }
}
