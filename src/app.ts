import { fastify } from 'fastify'
import { fastifyCors } from '@fastify/cors'
import {
  serializerCompiler,
  type ZodTypeProvider,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { ZodError } from 'zod/v4'
import fastifyJwt from '@fastify/jwt'
import { env } from './env/index'
import { fromZodError } from 'zod-validation-error'
import { customerRoutes } from './http/routes/customer-routes'
import { chargeRoutes } from './http/routes/charge-routes'
import { CustomerNotFound } from './http/errors/customer-not-found'
import { CustomerAlreadyExists } from './http/errors/customer-already-exists'
import { ChargeNotFound } from './http/errors/charge-not-found'
import { DuplicateCharge } from './http/errors/duplicate-charge'
import { InvalidChargeStatusTransition } from './http/errors/invalid-charge-status-transition'

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.register(fastifyCors, {
  origin: '*',
})

app.setSerializerCompiler(serializerCompiler)
app.setValidatorCompiler(validatorCompiler)
app.register(fastifyJwt, {
  secret: env.JWT_SECRET,
  sign: {
    expiresIn: '1d',
  },
})

app.get('/health', async () => {
  return { status: 'OK' }
})

// Registrar rotas
app.register(customerRoutes, { prefix: '/customers' })
app.register(chargeRoutes, { prefix: '/charges' })

app.setErrorHandler((error, _request, reply) => {
  if (error.statusCode === 400 && error.code === 'FST_ERR_VALIDATION') {
    return reply.status(400).send({
      message: 'Validation error.',
      errors: error.message,
    })
  }

  if (error instanceof ZodError) {
    return reply.status(400).send({
      message: 'Validation error.',
      errors: fromZodError(error).message,
    })
  }

  if (error instanceof CustomerNotFound) {
    return reply.status(404).send({
      message: error.message,
    })
  }

  if (error instanceof CustomerAlreadyExists) {
    return reply.status(409).send({
      message: error.message,
    })
  }

  if (error instanceof ChargeNotFound) {
    return reply.status(404).send({
      message: error.message,
    })
  }

  if (error instanceof DuplicateCharge) {
    return reply.status(409).send({
      message: error.message,
    })
  }

  if (error instanceof InvalidChargeStatusTransition) {
    return reply.status(400).send({
      message: error.message,
    })
  }

  console.error(error)

  return reply.status(500).send({ message: 'Internal server error.' })
})

export { app }
