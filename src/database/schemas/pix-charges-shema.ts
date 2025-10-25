import { text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { pgTable } from 'drizzle-orm/pg-core'
import { charges } from '../schema'

export const pixCharges = pgTable('pix_charges', {
  id: uuid('id').primaryKey().defaultRandom(),
  chargeId: uuid('charge_id')
    .references(() => charges.id)
    .notNull(),
  qrCode: text('qr_code').notNull(),
  pixKey: text('pix_key').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
})
