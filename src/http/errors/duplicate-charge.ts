export class DuplicateCharge extends Error {
  constructor() {
    super('Charge already processed with this idempotency key')
  }
}
