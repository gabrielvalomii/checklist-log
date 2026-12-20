// Dados de exemplo para o banco local: npm run db:seed
// Pode rodar várias vezes: só cria o que ainda não existe.
import { asc, eq } from 'drizzle-orm'
import { env } from '../shared/env.js'
import { hashPassword } from '../shared/password.js'
import { connectDatabase } from './index.js'
import { plants, setores, usuarios } from './schema/index.js'

const { db, close } = await connectDatabase(env)

try {
  if ((await db.select({ id: plants.id }).from(plants)).length === 0) {
    await db
      .insert(plants)
      .values([{ nome: 'Osasco' }, { nome: 'Campo Largo' }])
    console.log('Plantas de exemplo criadas.')
  }

  if ((await db.select({ id: setores.id }).from(setores)).length === 0) {
    const [plant] = await db
      .select({ id: plants.id })
      .from(plants)
      .orderBy(asc(plants.id))
    if (!plant) throw new Error('Sem planta para criar os setores')
    await db.insert(setores).values([
      { nome: 'Produção', plantId: plant.id },
      { nome: 'Manutenção', plantId: plant.id },
    ])
    console.log('Setores de exemplo criados.')
  }

  // Usuários de teste: matrícula 1 (ADM) e 2 (USER), senha AUTH_DEV_PASSWORD
  if (!env.AUTH_DEV_PASSWORD) {
    console.log(
      'AUTH_DEV_PASSWORD vazio no .env: usuários de teste não criados.',
    )
  } else {
    const [setor] = await db
      .select({ id: setores.id })
      .from(setores)
      .orderBy(asc(setores.id))
    if (!setor) throw new Error('Sem setor para criar os usuários')

    const exemplos = [
      { matricula: '1', nome: 'Admin de teste', perfil: 'ADM' as const },
      { matricula: '2', nome: 'Usuário de teste', perfil: 'USER' as const },
    ]
    for (const exemplo of exemplos) {
      const existe = await db
        .select({ id: usuarios.id })
        .from(usuarios)
        .where(eq(usuarios.matricula, exemplo.matricula))
      if (existe.length > 0) continue

      await db.insert(usuarios).values({
        ...exemplo,
        senhaHash: await hashPassword(env.AUTH_DEV_PASSWORD),
        setorId: setor.id,
      })
      console.log(`Usuário ${exemplo.matricula} (${exemplo.perfil}) criado.`)
    }
  }
} finally {
  await close()
}
