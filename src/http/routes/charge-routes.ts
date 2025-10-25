import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod'
import {
  createChargeController,
  getChargesController,
  getChargeByIdController,
  updateChargeStatusController,
} from '../controllers/charge-controller'
import type {
  CreateChargeType,
  UpdateChargeStatusType,
  ChargeFiltersType,
} from '../types/charge-types'
import {
  createChargeSchema,
  updateChargeStatusSchema,
  chargeFiltersSchema,
} from '../validations/charge-schema'
import z from 'zod'

export const chargeRoutes: FastifyPluginCallbackZod = (app) => {
  app.post<{ Body: CreateChargeType }>(
    '/',
    {
      schema: {
        body: createChargeSchema,
      },
    },
    createChargeController,
  )

  app.get<{ Querystring: ChargeFiltersType }>(
    '/',
    {
      schema: {
        querystring: chargeFiltersSchema.partial(),
      },
    },
    getChargesController,
  )

  app.get<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        params: z.object({
          id: z.string().uuid(),
        }),
      },
    },
    getChargeByIdController,
  )

  app.patch<{ Body: UpdateChargeStatusType; Params: { id: string } }>(
    '/:id/status',
    {
      schema: {
        body: updateChargeStatusSchema,
        params: z.object({
          id: z.string().uuid(),
        }),
      },
    },
    updateChargeStatusController,
  )
}
