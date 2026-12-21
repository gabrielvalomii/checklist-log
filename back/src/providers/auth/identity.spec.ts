import { describe, expect, it } from 'vitest'
import { toEmail, toEmployeeNumber, toName } from './identity.js'

describe('toEmployeeNumber', () => {
  it('keeps only the digits that matter', () => {
    expect(toEmployeeNumber('1234')).toBe('1234')
    expect(toEmployeeNumber(' 001234 ')).toBe('1234')
    expect(toEmployeeNumber(1234)).toBe('1234')
  })

  it('refuses what does not fit core.[User] (1 to 6 digits)', () => {
    expect(toEmployeeNumber('1234567')).toBeNull()
    expect(toEmployeeNumber('000')).toBeNull()
    expect(toEmployeeNumber('12a4')).toBeNull()
    expect(toEmployeeNumber('')).toBeNull()
    expect(toEmployeeNumber(null)).toBeNull()
  })
})

describe('toEmail / toName', () => {
  it('lowercases a valid email and drops an invalid one', () => {
    expect(toEmail(' John@Example.com ')).toBe('john@example.com')
    expect(toEmail('not an email')).toBeNull()
  })

  it('falls back when the name is missing and cuts it to 150 chars', () => {
    expect(toName('', '1234')).toBe('1234')
    expect(toName('a'.repeat(200), '1234')).toHaveLength(150)
  })
})
