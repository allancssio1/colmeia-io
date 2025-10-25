import type z from 'zod'
import type {
  createChargeSchema,
  updateChargeStatusSchema,
  chargeFiltersSchema,
  pixDataSchema,
  creditCardDataSchema,
  boletoDataSchema,
} from '../validations/charge-schema.js'

export type CreateChargeType = z.infer<typeof createChargeSchema>

export type UpdateChargeStatusType = z.infer<typeof updateChargeStatusSchema>

export type ChargeFiltersType = z.infer<typeof chargeFiltersSchema>

export type PixDataType = z.infer<typeof pixDataSchema>

export type CreditCardDataType = z.infer<typeof creditCardDataSchema>

export type BoletoDataType = z.infer<typeof boletoDataSchema>

export type PaymentMethod = 'PIX' | 'CREDIT_CARD' | 'BOLETO'

export type ChargeStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED'
