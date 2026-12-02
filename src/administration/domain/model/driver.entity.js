export class Driver {
  constructor(resource = {}) {
    this.id = resource.id ?? null
    this.fleetId = resource.fleetId ?? null
    this.firstName = resource.firstName ?? ''
    this.lastName = resource.lastName ?? ''
    this.email = resource.email ?? ''
    this.active = resource.active ?? true
    this.createdAt = resource.createdAt ?? null
    this.updatedAt = resource.updatedAt ?? null
  }

  get fullName() {
    return `${this.firstName} ${this.lastName}`.trim()
  }
}
