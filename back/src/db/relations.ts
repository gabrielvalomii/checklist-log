import { defineRelations } from 'drizzle-orm'
import * as core from './core-schema.js'
import * as schema from './schema/index.js'

// Relations for Drizzle's relational queries (db.query.*). They do not change
// the database; foreign keys are declared with the tables. The [core] tables
// are included so CheckList tables can relate to plants and work centers.
export const relations = defineRelations({ ...core, ...schema }, (r) => ({
  countries: {
    plants: r.many.plants(),
  },
  plants: {
    country: r.one.countries({
      from: r.plants.countryId,
      to: r.countries.id,
      optional: false,
    }),
    workCenters: r.many.workCenters(),
  },
  workCenters: {
    plant: r.one.plants({
      from: r.workCenters.plantId,
      to: r.plants.id,
      optional: false,
    }),
  },
}))
