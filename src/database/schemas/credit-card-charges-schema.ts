import { integer, pgTable, text, uuid } from 'drizzle-orm/pg-core'
import { charges } from '../schema'

export const creditCardCharges = pgTable('credit_card_charges', {
  id: uuid('id').primaryKey().defaultRandom(),
  chargeId: uuid('charge_id')
    .references(() => charges.id)
    .notNull(),
  installments: integer('installments').notNull(), // 1-12
  lastFourDigits: text('last_four_digits').notNull(),
  cardBrand: text('card_brand').notNull(),
})
