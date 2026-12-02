import { Workshop } from '../domain/model/workshop.entity.js'

export class WorkshopAssembler {
  static toEntity(resource) {
    return new Workshop(resource)
  }

  static toEntities(response) {
    return response.data.map((item) => this.toEntity(item))
  }
}
