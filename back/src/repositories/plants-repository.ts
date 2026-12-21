// What the use cases know about plants. They come from core.Plant (shared
// by every app) and only the ones linked to the CheckList in portal.AppPlant count.
// The MSSQL and in-memory classes implement this contract; use cases never
// import the database.

export interface Plant {
  id: number
  countryId: number
  code: string
  name: string
  slug: string
  active: boolean
  createdAt: Date
}

export interface PlantsRepository {
  // Plants the CheckList uses: linked to the app and active in core and in the
  // link, ordered by name
  findManyOfApp(): Promise<Plant[]>
}
