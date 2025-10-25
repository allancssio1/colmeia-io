import z from 'zod'

export const pixDataSchema = z.object({
  expiresInMinutes: z.number().min(1).max(1440).default(30),
})

export const creditCardDataSchema = z.object({
  installments: z.number().min(1).max(12),
  cardBrand: z.string().min(1),
  lastFourDigits: z.string().regex(/^\d{4}$/),
})

export const boletoDataSchema = z.object({
  dueDate: z.string().refine(
    (date) => {
      const dueDate = new Date(date)
      const now = new Date()
      const maxDate = new Date()
      maxDate.setDate(maxDate.getDate() + 60)
      return dueDate > now && dueDate <= maxDate
    },
    {
      message: 'Data de vencimento deve ser futura e no máximo 60 dias',
    },
  ),
})

export const createChargeSchema = z.discriminatedUnion('paymentMethod', [
  z.object({
    customerId: z.uuid(),
    amount: z.number().positive().max(999999.99),
    currency: z.string().length(3).default('BRL'),
    paymentMethod: z.literal('PIX'),
    pixData: pixDataSchema.optional(),
  }),
  z.object({
    customerId: z.uuid(),
    amount: z.number().positive().max(999999.99),
    currency: z.string().length(3).default('BRL'),
    paymentMethod: z.literal('CREDIT_CARD'),
    creditCardData: creditCardDataSchema,
  }),
  z.object({
    customerId: z.uuid(),
    amount: z.number().positive().max(999999.99),
    currency: z.string().length(3).default('BRL'),
    paymentMethod: z.literal('BOLETO'),
    boletoData: boletoDataSchema,
  }),
])

export const updateChargeStatusSchema = z.object({
  status: z.enum(['PAID', 'FAILED', 'EXPIRED']),
})

export const chargeFiltersSchema = z.object({
  customerId: z.uuid().optional(),
  status: z.enum(['PENDING', 'PAID', 'FAILED', 'EXPIRED']).optional(),
  paymentMethod: z.enum(['PIX', 'CREDIT_CARD', 'BOLETO']).optional(),
  page: z.coerce.number().positive().default(1),
  limit: z.coerce.number().positive().max(100).default(10),
})
