import { PerguntaNotCreatedError } from '../../../_errors/pergunta-errors/pergunta-not-created-error.js'
import type {
  createpergunta,
  perguntaRepository,
} from '../../../repositories/perguntas-repository.js'
import { ensureAdmin } from '../../auth/ensure-admin.js'
import type { SessionUser } from '../../auth/session-user.js'
import type {
  VersoesRepository
} from '../../../repositories/versoes-repository.js'

export class CreatePergunta {
  constructor(private readonly perguntasRepository: perguntaRepository,
              private readonly versaoRepository: VersoesRepository
  ) {}

  async execute(user: SessionUser, data: createpergunta) {
    ensureAdmin(user)
    const varversaoid = await this.versaoRepository.findById(data.versaoid)
    if (!varversaoid) throw new Error ("Erro, essa versão nao existe")

    if (varversaoid.status === "ATIVA") throw new Error ("Erro, a versão esta ativa")

    const pergunta = await this.perguntasRepository.Findcreate(data)
    if (!pergunta) throw new PerguntaNotCreatedError()

    return pergunta
  }
}
