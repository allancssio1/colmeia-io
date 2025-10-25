import { relations } from 'drizzle-orm'
import { charges, customers } from '../schema'

export const customersRelations = relations(customers, ({ many }) => ({
  charges: many(charges),
}))
