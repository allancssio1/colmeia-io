import { pgEnum } from 'drizzle-orm/pg-core'

export const paymentMethodEnum = pgEnum('payment_method', [
  'PIX',
  'CREDIT_CARD',
  'BOLETO',
])
