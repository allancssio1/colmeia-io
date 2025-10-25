import { relations } from 'drizzle-orm'
import {
  boletoCharges,
  charges,
  creditCardCharges,
  customers,
  pixCharges,
} from '../schema'

export const chargesRelations = relations(charges, ({ one }) => ({
  customer: one(customers, {
    fields: [charges.customerId],
    references: [customers.id],
  }),
  pixCharge: one(pixCharges),
  creditCardCharge: one(creditCardCharges),
  boletoCharge: one(boletoCharges),
}))
