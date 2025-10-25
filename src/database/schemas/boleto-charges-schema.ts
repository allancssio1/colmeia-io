import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { charges } from '../schema'

export const boletoCharges = pgTable('boleto_charges', {
  id: uuid('id').primaryKey().defaultRandom(),
  chargeId: uuid('charge_id')
    .references(() => charges.id)
    .notNull(),
  barcode: text('barcode').notNull(),
  dueDate: timestamp('due_date').notNull(),
  boletoUrl: text('boleto_url').notNull(),
})
