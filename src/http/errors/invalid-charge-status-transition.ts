export class InvalidChargeStatusTransition extends Error {
  constructor(currentStatus: string, requestedStatus: string) {
    super(`Invalid status transition: ${currentStatus} -> ${requestedStatus}`)
  }
}
