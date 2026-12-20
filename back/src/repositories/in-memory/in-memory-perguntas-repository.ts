import type {
  createpergunta,
  pergunta,
  perguntaRepository,
} from '../perguntas-repository.js'

// Faz o mesmo que o mssql, mas numa lista na memória: para os testes
export class InMemoryPerguntasRepository implements perguntaRepository {
  public items: pergunta[] = []

  async findMany(versaoid: number) {
    return this.items
      .filter((item) => item.versaoid === versaoid)
      .toSorted((a, b) => a.ordem - b.ordem)
  }

  async findByid(id: number) {
    return this.items.find((item) => item.id === id) ?? null
  }

  async FindByversao(versaoid: number, id: number) {
    const encontrada = this.items.find(
      (item) => item.id === id && item.versaoid === versaoid,
    )
    return encontrada ?? null
  }

  async Findcreate(data: createpergunta) {
    // O banco gera o id e não devolve o tiporesposta (não está na interface)
    const nova: pergunta = {
      id: this.items.length + 1,
      versaoid: data.versaoid,
      ordem: data.ordem,
      descricao: data.descricao,
      obrigatorio: data.obrigatorio,
    }
    this.items.push(nova)
    return nova
  }
}
