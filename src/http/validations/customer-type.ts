import z from 'zod'

export const createCustomerBodySchema = z.object({
  name: z.string(),
  email: z.email(),
  document: z.string(),
  phone: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
})
