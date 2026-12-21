import { z } from 'zod'

// Same format as the login: digits, leading zeros dropped ("0123" → "123"),
// 1 to 6 digits (the core.[User] key). Shared by every route that receives
// a person.
export const employeeNumberSchema = z
  .string()
  .trim()
  .regex(/^0*[1-9]\d{0,5}$/, 'Employee number: 1 to 6 digits')
  .transform((value) => value.replace(/^0+/, ''))
