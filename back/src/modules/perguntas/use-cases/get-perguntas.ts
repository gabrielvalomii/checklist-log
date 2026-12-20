import { PerguntasNotFoundError } from '../../../_errors/pergunta-errors/perguntas-not-found-error.js'
import type { perguntaRepository } from '../../../repositories/perguntas-repository.js'

export class GetPerguntas {
  constructor(private readonly perguntasRepository: perguntaRepository) {}

  async execute(versaoid: number) {
    const perguntas = await this.perguntasRepository.findMany(versaoid)
    if (!perguntas) throw new PerguntasNotFoundError()

    return { perguntas }
  }
}
