import { db } from '../../database/connection'
import { eq as EQ } from 'drizzle-orm'
import { customers } from '../../database/schema'
import type {
  CreateCustomerType,
  UpdateCustomerType,
} from '../types/customer-types'
import { CustomerNotFound } from '../errors/customer-not-found'
import { CustomerAlreadyExists } from '../errors/customer-already-exists'

export const createCustomerService = async (data: CreateCustomerType) => {
  const customerByEmail = await db.query.customers.findFirst({
    where: (customers, { eq }) => eq(customers.email, data.email),
  })

  if (customerByEmail) {
    throw new CustomerAlreadyExists('email')
  }

  const customerByDocument = await db.query.customers.findFirst({
    where: (customers, { eq }) => eq(customers.document, data.document),
  })

  if (customerByDocument) {
    throw new CustomerAlreadyExists('document')
  }

  const customer = await db
    .insert(customers)
    .values({
      name: data.name,
      email: data.email,
      document: data.document.replace(/\D/g, ''),
      phone: data.phone,
      address: '',
      city: '',
      state: '',
      zip: '',
    })
    .returning()

  return customer[0]
}

export const getAllCustomersService = async () => {
  return (await db.select().from(customers)) ?? []
}

export const getCustomerByIdService = async (id: string) => {
  const customer = await db.query.customers.findFirst({
    where: (customers, { eq }) => eq(customers.id, id),
  })

  if (!customer) {
    throw new CustomerNotFound()
  }

  return customer
}

export const updateCustomerService = async ({
  data,
  id,
}: {
  data: UpdateCustomerType
  id: string
}) => {
  const customerFound = await db.query.customers.findFirst({
    where: (customers, { eq }) => eq(customers.id, id),
  })

  if (!customerFound) {
    throw new CustomerNotFound()
  }

  if (data.email && data.email !== customerFound.email) {
    const customerByEmail = await db.query.customers.findFirst({
      where: (customers, { eq }) => eq(customers.email, data.email!),
    })

    if (customerByEmail) {
      throw new CustomerAlreadyExists('email')
    }
  }

  const updated = await db
    .update(customers)
    .set({
      ...data,
      phone: data.phone ?? customerFound.phone,
      updatedAt: new Date(),
    })
    .where(EQ(customers.id, id))
    .returning()

  return updated[0]
}

export const deleteCustomerService = async (id: string) => {
  const customer = await db.query.customers.findFirst({
    where: (customers, { eq }) => eq(customers.id, id),
  })

  if (!customer) {
    throw new CustomerNotFound()
  }

  await db.delete(customers).where(EQ(customers.id, id)).execute()

  return id
}
