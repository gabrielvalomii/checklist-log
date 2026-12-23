// What the use cases know about questions (checklist.Perguntas). The MSSQL
// and in-memory classes implement this contract; use cases never import the
// database. Read only: questions are saved by the checklists repository, in
// the same transaction as the checklist (create and update).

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
