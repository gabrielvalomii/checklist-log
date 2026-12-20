import type { Usuario } from '../../repositories/usuarios-repository.js'

// Quem está logado: o que o requireAuth coloca em request.user
export type SessionUser = Usuario
