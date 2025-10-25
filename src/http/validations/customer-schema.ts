import z from 'zod'

export const createCustomerSchema = z.object({
  name: z.string().min(3).max(200),
  email: z.email().toLowerCase(),
  document: z.string().regex(/^\d{11}$|^\d{14}$/),
  phone: z.string().regex(/^\+55\d{10,11}$/),
})

export const updateCustomerSchema = z.object({
  name: z.string().min(3).max(200).optional(),
  email: z.email().toLowerCase().optional(),
  phone: z
    .string()
    .regex(/^\+55\d{10,11}$/)
    .optional(),
})

export const customerSchema = createCustomerSchema.extend({
  id: z.uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
})
