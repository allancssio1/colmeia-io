import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod'
import {
  createCustomerController,
  deleteCustomerController,
  getAllCustomersController,
  getCustomerByIdController,
  updateCustomerController,
} from '../controllers/customer-controller'
import type {
  CreateCustomerType,
  UpdateCustomerType,
} from '../types/customer-types'
import {
  createCustomerSchema,
  updateCustomerSchema,
} from '../validations/customer-schema'
import z from 'zod'

export const customerRoutes: FastifyPluginCallbackZod = (app) => {
  app.post<{ Body: CreateCustomerType }>(
    '/',
    {
      schema: {
        body: createCustomerSchema,
      },
    },
    createCustomerController,
  )

  app.get('/', getAllCustomersController)

  app.get<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        params: z.object({
          id: z.uuid(),
        }),
      },
    },
    getCustomerByIdController,
  )

  app.patch<{ Body: UpdateCustomerType; Params: { id: string } }>(
    '/:id',
    {
      schema: {
        body: updateCustomerSchema,
        params: z.object({
          id: z.uuid(),
        }),
      },
    },
    updateCustomerController,
  )

  app.delete<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        params: z.object({
          id: z.uuid(),
        }),
      },
    },
    deleteCustomerController,
  )
}
