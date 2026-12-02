export class IncidentType {
  constructor(resource = {}) {
    this.id = resource.id ?? null
    this.name = resource.name ?? ''
    this.detail = resource.detail ?? ''
    this.createdAt = resource.createdAt ?? null
    this.updatedAt = resource.updatedAt ?? null
  }
}
