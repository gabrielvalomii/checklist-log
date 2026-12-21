import { z } from 'zod'

// HTTP contract of the auth module. Only routes import this file.

const password = z.string().min(1).max(512)

export const myhdLoginBodySchema = z
  .object({
    // Text, not a number: leading zeros are what the person types in MyHD
    employeeNumber: z
      .string()
      .trim()
      .regex(/^\d{1,20}$/, 'Digits only'),
    password, // PIN or MyHD password
  })
  .meta({ id: 'MyhdLoginBody' })

export const activeDirectoryLoginBodySchema = z
  .object({
    // "user", "DOMAIN\user" or "user@domain.local"
    username: z.string().trim().min(1).max(256),
    password, // Windows password
  })
  .meta({ id: 'ActiveDirectoryLoginBody' })

// What the frontend gets to know about the logged-in user. The token itself
// is never in the body: it travels only in the HttpOnly cookie.
export const sessionUserSchema = z
  .object({
    employeeNumber: z.string(),
    displayName: z.string(),
    roles: z.array(z.string()),
    isAdmin: z.boolean(),
  })
  .meta({ id: 'SessionUser' })

export const sessionResponseSchema = z.object({ user: sessionUserSchema })

export const meResponseSchema = z.object({ user: sessionUserSchema })
