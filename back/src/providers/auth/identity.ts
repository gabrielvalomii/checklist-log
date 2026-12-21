import { z } from 'zod'

// Helpers shared by the login providers to turn what MyHD / Active Directory
// send into values that fit core.[User].

// core.[User].EmployeeNumber is nvarchar(6) with a CHECK: digits only, 1 to 6
// characters. portal.AppUserRole.identity_key stores the same digits.
const MAX_EMPLOYEE_NUMBER_LENGTH = 6

/**
 * "00123" → "123". Null when the value is not a positive whole number that
 * fits core.[User] (1 to 6 digits once the leading zeros are gone). Both
 * login methods go through here, so the same person always gets the same
 * employee number whether they typed "0123" in MyHD or AD has "123".
 */
export function toEmployeeNumber(value: unknown): string | null {
  const text = toText(value)
  if (!text || !/^\d{1,20}$/.test(text)) return null

  const digits = text.replace(/^0+/, '')
  if (digits === '' || digits.length > MAX_EMPLOYEE_NUMBER_LENGTH) return null
  return digits
}

const emailSchema = z.email().max(256)

/** Lowercased email, or null when missing or invalid (core.[User].Email is optional). */
export function toEmail(value: unknown): string | null {
  const email = toText(value)?.toLowerCase()
  return emailSchema.safeParse(email).success ? (email ?? null) : null
}

/** Trimmed name that fits core.[User].Name (nvarchar(150)). */
export function toName(value: unknown, fallback: string): string {
  return (toText(value) ?? fallback).slice(0, 150)
}

/** Trimmed text; numbers become text; empty values become null. */
export function toText(value: unknown): string | null {
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string' && value.trim() !== '') return value.trim()
  return null
}
