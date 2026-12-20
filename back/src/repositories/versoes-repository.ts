// ATIVA = a versão em uso, a que as buscas trazem. Só uma por checklist.
// INATIVA = qualquer outra (nova, ainda sendo montada, ou antiga)
export const VERSAO_STATUS = ['ATIVA', 'INATIVA'] as const
export type VersaoStatus = (typeof VERSAO_STATUS)[number]

export interface Versao {
  id: number
  checklistId: number
  numeroVersao: number
  status: VersaoStatus
  criadoEm: Date
}

export interface createversao {
  checklistId: number
  numeroVersao: number
  // Opcional: se não mandar, o banco usa o default INATIVA
  status?: VersaoStatus
}

export interface VersoesRepository {
  // Da mais nova para a mais antiga
  findMany(checklistId: number): Promise<Versao[]>

  findById(id: number): Promise<Versao | null>

  // Grava a versão. Se for ATIVA, inativa a que estava ativa (numa transação)
  Findcreate(data: createversao): Promise<Versao>
}
