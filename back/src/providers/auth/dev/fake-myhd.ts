import type { MyhdFetch } from '../myhd-auth-provider.js'

// LOCAL DEVELOPMENT ONLY (AUTH_DEV_MODE=true). Never enabled in production:
// env.ts refuses to start with AUTH_DEV_MODE=true and NODE_ENV=production.
//
// Stands in for the MyHD API while the company API cannot be reached from
// this machine. It answers in the same format as MyHD, so the real
// MyhdAuthProvider still validates and reads the response:
//
//   request:  { num_empleado, password, aplicacion }
//   OK:       { respuesta: 'OK', codigo: 200, num_empleado, nombre, email }
//   rejected: { respuesta: 'ERROR', codigo: 401, mensaje }
//
// Any employee number logs in with the password set in AUTH_DEV_PASSWORD.

// Made-up people with a real-looking name (also in db-local/03-seed.sql).
// Any other number is "Usuário Dev <number>".
const NAMES: Record<number, string> = { 2001: 'Carlos Mendes' }

const myhdBody = (body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

export function createFakeMyhdFetch(devPassword: string): MyhdFetch {
  return async (_url, init) => {
    const request = JSON.parse(String(init.body ?? '{}')) as {
      num_empleado?: unknown
      password?: unknown
    }
    const numEmpleado = String(request.num_empleado ?? '').trim()

    if (numEmpleado === '' || request.password !== devPassword) {
      return myhdBody({
        respuesta: 'ERROR',
        codigo: 401,
        mensaje: 'Usuario o contraseña incorrectos',
      })
    }

    const number = Number(numEmpleado) // "0001" → 1, like core.[User]
    return myhdBody({
      respuesta: 'OK',
      codigo: 200,
      num_empleado: numEmpleado,
      nombre: NAMES[number] ?? `Usuário Dev ${number}`,
      email: `dev${number}@checklist.local`,
    })
  }
}
