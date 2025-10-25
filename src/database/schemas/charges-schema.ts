import { decimal, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { chargeStatusEnum, customers, paymentMethodEnum } from '../schema'

export const charges = pgTable('charges', {
  id: uuid('id').primaryKey().defaultRandom(),
  customerId: uuid('customer_id')
    .references(() => customers.id)
    .notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: text('currency').default('BRL').notNull(),
  paymentMethod: paymentMethodEnum('payment_method').notNull(),
  status: chargeStatusEnum('status').default('PENDING').notNull(),
  idempotencyKey: text('idempotency_key').unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
