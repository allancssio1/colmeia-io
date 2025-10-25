export class CustomerAlreadyExists extends Error {
  constructor(field: string) {
    super(`Customer already exists with this ${field}`)
  }
}
