import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

// scrypt já vem no Node: nenhuma dependência a mais para guardar senhas
const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keyLength: number,
) => Promise<Buffer>

const KEY_LENGTH = 64

// Formato gravado no banco: scrypt$<salt>$<hash>, em hexadecimal. O salt é
// aleatório, então a mesma senha gera hashes diferentes.
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scryptAsync(password, salt, KEY_LENGTH)
  return `scrypt$${salt}$${hash.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string) {
  const [algorithm, salt, hashHex] = stored.split('$')
  if (algorithm !== 'scrypt' || !salt || !hashHex) return false

  const expected = Buffer.from(hashHex, 'hex')
  const actual = await scryptAsync(password, salt, expected.length)

  // Compara em tempo constante: não dá pistas de quantos bytes acertaram
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
