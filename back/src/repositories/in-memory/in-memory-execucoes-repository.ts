import type {
  CreateExecucaoData,
  Execucao,
  ExecucoesRepository,
} from '../execucoes-repository.js'
import { InMemoryRespostasRepository } from './in-memory-respostas-repository.js'

// Fake repository for unit tests: checklist.Execucao in an array. The
// answers go to the answers repository (tests that read them pass the same
// instance).
export class InMemoryExecucoesRepository implements ExecucoesRepository {
  public items: Execucao[] = []

  constructor(
    private readonly respostasRepository = new InMemoryRespostasRepository(),
  ) {}

  async findMany(checklistId: number) {
    // Newest first: the last one created comes first
    return this.items.filter((e) => e.checklistId === checklistId).reverse()
  }

  async findManyByEmployeeNumber(employeeNumber: string) {
    return this.items
      .filter((e) => e.employeeNumber === employeeNumber)
      .reverse()
  }

  async findById(id: number) {
    return this.items.find((e) => e.id === id) ?? null
  }

  async existsByVersao(checklistId: number, versao: number) {
    return this.items.some(
      (e) => e.checklistId === checklistId && e.versao === versao,
    )
  }

  async create({ respostas, ...data }: CreateExecucaoData) {
    const execucao: Execucao = {
      id: this.items.length + 1,
      ...data,
      cargoCrea: data.cargoCrea ?? null,
      dataExecucao: new Date(),
    }
    this.items.push(execucao)

    for (const r of respostas) {
      this.respostasRepository.items.push({
        id: this.respostasRepository.items.length + 1,
        execucaoId: execucao.id,
        ...r,
      })
    }

    return execucao
  }
}
