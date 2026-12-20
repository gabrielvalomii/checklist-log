import type { Versao, VersoesRepository } from '../versoes-repository.js'

// Só o necessário para testar a cópia de perguntas entre versões
export interface PerguntaEmMemoria {
  id: number
  versaoId: number
  ordem: number
  descricao: string
  tipoResposta: string
  obrigatoria: boolean
}

export class InMemoryVersoesRepository implements VersoesRepository {
  public items: Versao[] = []
  public perguntas: PerguntaEmMemoria[] = []

  async findMany(checklistId: number) {
    return this.items
      .filter((item) => item.checklistId === checklistId)
      .toSorted((a, b) => b.numeroVersao - a.numeroVersao)
  }

  async findById(id: number) {
    return this.items.find((item) => item.id === id) ?? null
  }

  // Helper dos testes e do repositório de checklists em memória
  add(data: Omit<Versao, 'id' | 'criadoEm'>) {
    const versao: Versao = {
      id: this.items.length + 1,
      criadoEm: new Date(),
      ...data,
    }
    this.items.push(versao)
    return versao
  }

  async createNext(checklistId: number) {
    const [ultima] = await this.findMany(checklistId)
    const nova = this.add({
      checklistId,
      numeroVersao: (ultima?.numeroVersao ?? 0) + 1,
      status: 'INATIVA',
    })

    if (ultima) {
      const copias = this.perguntas
        .filter((p) => p.versaoId === ultima.id)
        .map((p, i) => ({
          ...p,
          id: this.perguntas.length + i + 1,
          versaoId: nova.id,
        }))
      this.perguntas.push(...copias)
    }

    return nova
  }

  async ativar(versaoId: number) {
    const alvo = this.items.find(
      (item) => item.id === versaoId && item.status === 'INATIVA',
    )
    if (!alvo) return false

    for (const item of this.items) {
      if (item.checklistId === alvo.checklistId && item.status === 'ATIVA') {
        item.status = 'INATIVA'
      }
    }
    alvo.status = 'ATIVA'
    return true
  }
}
