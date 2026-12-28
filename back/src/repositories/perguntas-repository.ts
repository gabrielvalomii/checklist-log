export interface Pergunta {
  id: number
  tituloId: number
  pergunta: string
  descricao: string | null
}

export interface PerguntasRepository {
  // The questions of several titles at once (e.g. all titles of a version)
  findManyByTitulos(tituloIds: number[]): Promise<Pergunta[]>
}
