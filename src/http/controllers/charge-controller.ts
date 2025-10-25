import type { FastifyReply, FastifyRequest } from 'fastify'
import {
  createChargeService,
  getChargesService,
  getChargeByIdService,
  updateChargeStatusService,
} from '../services/charge-service'
import type {
  CreateChargeType,
  UpdateChargeStatusType,
  ChargeFiltersType,
} from '../types/charge-types'

export const createChargeController = async (
  request: FastifyRequest<{ Body: CreateChargeType }>,
  reply: FastifyReply,
) => {
  const { body, headers } = request
  const idempotencyKey = headers['idempotency-key'] as string | undefined

  const result = await createChargeService(body, idempotencyKey)

  return reply.status(201).send(result)
}

export const getChargesController = async (
  request: FastifyRequest<{ Querystring: ChargeFiltersType }>,
  reply: FastifyReply,
) => {
  const filters = request.query

  const charges = await getChargesService(filters)

  return reply.status(200).send(charges)
}

export const getChargeByIdController = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  const { id } = request.params

  const charge = await getChargeByIdService(id)

  return reply.status(200).send(charge)
}

export const updateChargeStatusController = async (
  request: FastifyRequest<{
    Params: { id: string }
    Body: UpdateChargeStatusType
  }>,
  reply: FastifyReply,
) => {
  const { id } = request.params
  const { status } = request.body

  const result = await updateChargeStatusService({ id, status })

  return reply.status(200).send(result)
}