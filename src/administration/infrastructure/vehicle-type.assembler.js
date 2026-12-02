import { VehicleType } from '../domain/model/vehicle-type.entity.js'

export class VehicleTypeAssembler {
  static toEntity(resource) {
    return new VehicleType(resource)
  }

  static toEntities(response) {
    return response.data.map((item) => this.toEntity(item))
  }
}
