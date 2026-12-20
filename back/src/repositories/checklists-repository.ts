import type { Versao } from './versoes-repository.js'

export interface Checklist {
  id: number
  codigo: string
  nome: string
  setorId: number
}

export interface CreateChecklistData {
  codigo: string
  nome: string
  setorId: number
}

export interface ChecklistsRepository {
  // Ordenados por nome; com setorId, só os desse setor
  findMany(filtro: { setorId?: number }): Promise<Checklist[]>

  findById(id: number): Promise<Checklist | null>

  findByCodigo(codigo: string): Promise<Checklist | null>

  // Grava o checklist e a versão 1 (ATIVA) juntos, numa transação: ou os
  // dois existem, ou nenhum
  createWithFirstVersion(
    data: CreateChecklistData,
  ): Promise<{ checklist: Checklist; versao: Versao }>
}
