import { FastifyRequest } from 'fastify'
import { CreateCustomerType, UpdateCustomerType } from './customer-types'

export interface CreateCustomerRequest extends FastifyRequest {
  body: CreateCustomerType
}

export interface UpdateCustomerRequest extends FastifyRequest {
  body: UpdateCustomerType
  params: {
    id: string
  }
}

export interface GetCustomerByIdRequest extends FastifyRequest {
  params: {
    id: string
  }
}

export interface DeleteCustomerRequest extends FastifyRequest {
  params: {
    id: string
  }
}
