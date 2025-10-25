import { db } from '../../database/connection'
import { eq as EQ, and, desc } from 'drizzle-orm'
import {
  charges,
  pixCharges,
  creditCardCharges,
  boletoCharges,
} from '../../database/schema'
import type {
  CreateChargeType,
  UpdateChargeStatusType,
  ChargeFiltersType,
} from '../types/charge-types'
import { CustomerNotFound } from '../errors/customer-not-found'
import { ChargeNotFound } from '../errors/charge-not-found'
import { DuplicateCharge } from '../errors/duplicate-charge'
import { InvalidChargeStatusTransition } from '../errors/invalid-charge-status-transition'
import { randomUUID } from 'node:crypto'

const generatePixQRCode = (amount: number, pixKey: string): string => {
  return `00020126580014BR.GOV.BCB.PIX0136${pixKey}5204000053039865802BR5925${amount}6009SAO PAULO62070503***63041D3D`
}

const generatePixKey = (): string => {
  return randomUUID()
}

const generateBoletoBarcode = (): string => {
  const randomDigits = Math.floor(Math.random() * 1000000000000)
    .toString()
    .padStart(12, '0')
  return `34191.79001 01234.567891 ${randomDigits} 1 12340000010000`
}

const generateBoletoUrl = (chargeId: string): string => {
  return `https://boleto.example.com/${chargeId}`
}

export const createChargeService = async (
  data: CreateChargeType,
  idempotencyKey?: string,
) => {
  if (idempotencyKey) {
    const existingCharge = await db.query.charges.findFirst({
      where: (charges, { eq }) => eq(charges.idempotencyKey, idempotencyKey),
    })

    if (existingCharge) {
      throw new DuplicateCharge()
    }
  }

  const customer = await db.query.customers.findFirst({
    where: (customers, { eq }) => eq(customers.id, data.customerId),
  })

  if (!customer) {
    throw new CustomerNotFound()
  }

  const charge = await db
    .insert(charges)
    .values({
      customerId: data.customerId,
      amount: data.amount.toString(),
      currency: data.currency || 'BRL',
      paymentMethod: data.paymentMethod,
      status: 'PENDING',
      idempotencyKey: idempotencyKey,
    })
    .returning()

  const createdCharge = charge[0]

  switch (data.paymentMethod) {
    case 'PIX': {
      const expiresInMinutes = data.pixData?.expiresInMinutes || 30
      const expiresAt = new Date()
      expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes)

      const pixKey = generatePixKey()
      const qrCode = generatePixQRCode(data.amount, pixKey)

      await db.insert(pixCharges).values({
        chargeId: createdCharge.id,
        qrCode,
        pixKey,
        expiresAt,
      })

      return {
        ...createdCharge,
        pixData: {
          qrCode,
          pixKey,
          expiresAt,
        },
      }
    }

    case 'CREDIT_CARD': {
      if (!data.creditCardData) {
        throw new Error('Credit card data is required')
      }

      await db.insert(creditCardCharges).values({
        chargeId: createdCharge.id,
        installments: data.creditCardData.installments,
        lastFourDigits: data.creditCardData.lastFourDigits,
        cardBrand: data.creditCardData.cardBrand,
      })

      return {
        ...createdCharge,
        creditCardData: data.creditCardData,
      }
    }

    case 'BOLETO': {
      if (!data.boletoData) {
        throw new Error('Boleto data is required')
      }

      const barcode = generateBoletoBarcode()
      const boletoUrl = generateBoletoUrl(createdCharge.id)

      await db.insert(boletoCharges).values({
        chargeId: createdCharge.id,
        barcode,
        dueDate: new Date(data.boletoData.dueDate),
        boletoUrl,
      })

      return {
        ...createdCharge,
        boletoData: {
          barcode,
          dueDate: data.boletoData.dueDate,
          boletoUrl,
        },
      }
    }
  }
}

export const getChargesService = async (filters?: ChargeFiltersType) => {
  const conditions = []

  if (filters?.customerId) {
    conditions.push(EQ(charges.customerId, filters.customerId))
  }

  if (filters?.status) {
    conditions.push(EQ(charges.status, filters.status))
  }

  if (filters?.paymentMethod) {
    conditions.push(EQ(charges.paymentMethod, filters.paymentMethod))
  }

  const page = filters?.page || 1
  const limit = filters?.limit || 10
  const offset = (page - 1) * limit

  const result = await db
    .select()
    .from(charges)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(charges.createdAt))
    .limit(limit)
    .offset(offset)

  return result
}

export const getChargeByIdService = async (id: string) => {
  const charge = await db.query.charges.findFirst({
    where: (charges, { eq }) => eq(charges.id, id),
  })

  if (!charge) {
    throw new ChargeNotFound()
  }

  let paymentData = {}

  switch (charge.paymentMethod) {
    case 'PIX': {
      const pixData = await db.query.pixCharges.findFirst({
        where: (pixCharges, { eq }) => eq(pixCharges.chargeId, id),
      })
      if (pixData) {
        paymentData = { pixData }
      }
      break
    }

    case 'CREDIT_CARD': {
      const creditCardData = await db.query.creditCardCharges.findFirst({
        where: (creditCardCharges, { eq }) =>
          eq(creditCardCharges.chargeId, id),
      })
      if (creditCardData) {
        paymentData = { creditCardData }
      }
      break
    }

    case 'BOLETO': {
      const boletoData = await db.query.boletoCharges.findFirst({
        where: (boletoCharges, { eq }) => eq(boletoCharges.chargeId, id),
      })
      if (boletoData) {
        paymentData = { boletoData }
      }
      break
    }
  }

  return {
    ...charge,
    ...paymentData,
  }
}

export const updateChargeStatusService = async ({
  id,
  status,
}: {
  id: string
  status: UpdateChargeStatusType['status']
}) => {
  const charge = await db.query.charges.findFirst({
    where: (charges, { eq }) => eq(charges.id, id),
  })

  if (!charge) {
    throw new ChargeNotFound()
  }

  const validTransitions: Record<string, string[]> = {
    PENDING: ['PAID', 'FAILED', 'EXPIRED'],
    PAID: [],
    FAILED: [],
    EXPIRED: [],
  }

  if (!validTransitions[charge.status]?.includes(status)) {
    throw new InvalidChargeStatusTransition(charge.status, status)
  }

  const updated = await db
    .update(charges)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(EQ(charges.id, id))
    .returning()

  return updated[0]
}
