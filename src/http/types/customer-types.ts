import type z from 'zod'
import type {
  customerSchema,
  createCustomerSchema,
  updateCustomerSchema,
} from '../validations/customer-schema.js'

export type CustomerType = z.infer<typeof customerSchema>

export type CreateCustomerType = z.infer<typeof createCustomerSchema>

export type UpdateCustomerType = z.infer<typeof updateCustomerSchema>
