import { FastifyRequest } from 'fastify'
import {
  ChargeFiltersType,
  CreateChargeType,
  UpdateChargeStatusType,
} from './charge-types'

export interface CreateChargeRequest extends FastifyRequest {
  body: CreateChargeType
  headers: {
    'idempotency-key'?: string
  }
}

export interface GetChargesRequest extends FastifyRequest {
  querystring: ChargeFiltersType
}

export interface GetChargeByIdRequest extends FastifyRequest {
  params: {
    id: string
  }
}

export interface UpdateChargeStatusRequest extends FastifyRequest {
  params: {
    id: string
  }
  body: UpdateChargeStatusType
}
