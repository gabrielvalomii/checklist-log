import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryFuncionariosRepository } from '../../../repositories/in-memory/in-memory-funcionarios-repository.js'
import { GetFuncionarioLogado } from './get-funcionario-logado.js'

let funcionariosRepository: InMemoryFuncionariosRepository
let sut: GetFuncionarioLogado

describe('GetFuncionarioLogado', () => {
  beforeEach(() => {
    funcionariosRepository = new InMemoryFuncionariosRepository()
    funcionariosRepository.items.push({
      employeeNumber: '2001',
      nome: 'Carlos Mendes da Silva',
      cargo: 'Operador de Empilhadeira',
    })
    sut = new GetFuncionarioLogado(funcionariosRepository)
  })

  it('returns the full name and job title from the employees table', async () => {
    const { funcionario } = await sut.execute({
      employeeNumber: '2001',
      nomeLogin: 'Carlos Mendes',
    })

    expect(funcionario).toEqual({
      employeeNumber: '2001',
      nome: 'Carlos Mendes da Silva',
      cargo: 'Operador de Empilhadeira',
    })
  })

  it('returns the login name and no job title for someone missing from it', async () => {
    const { funcionario } = await sut.execute({
      employeeNumber: '5555',
      nomeLogin: 'Usuário Dev 5555',
    })

    expect(funcionario).toEqual({
      employeeNumber: '5555',
      nome: 'Usuário Dev 5555',
      cargo: null,
    })
  })
})
