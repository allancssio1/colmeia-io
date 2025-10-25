import type { FastifyReply, FastifyRequest } from 'fastify'
import {
  createCustomerService,
  deleteCustomerService,
  getAllCustomersService,
  getCustomerByIdService,
  updateCustomerService,
} from '../services/customer-service'
import {
  CreateCustomerRequest,
  DeleteCustomerRequest,
  GetCustomerByIdRequest,
  UpdateCustomerRequest,
} from '../types/customer-request-types'

export const createCustomerController = async (
  request: CreateCustomerRequest,
  reply: FastifyReply,
) => {
  const { body } = request

  const result = await createCustomerService(body)

  return reply.status(201).send(result)
}

export const getAllCustomersController = async (
  _request: FastifyRequest,
  reply: FastifyReply,
) => {
  const customers = await getAllCustomersService()

  return reply.status(200).send(customers)
}

export const getCustomerByIdController = async (
  request: GetCustomerByIdRequest,
  reply: FastifyReply,
) => {
  const { id } = request.params

  const customer = await getCustomerByIdService(id)

  return reply.status(200).send(customer)
}

export const updateCustomerController = async (
  request: UpdateCustomerRequest,
  reply: FastifyReply,
) => {
  const { body, params } = request

  const result = await updateCustomerService({
    data: body,
    id: params.id,
  })

  return reply.status(200).send(result)
}

export const deleteCustomerController = async (
  request: DeleteCustomerRequest,
  reply: FastifyReply,
) => {
  const { id } = request.params

  await deleteCustomerService(id)

  return reply.status(204).send()
}
