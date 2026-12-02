import { Driver } from '../domain/model/driver.entity.js'

export class DriverAssembler {
  static toEntity(resource) {
    return new Driver(resource)
  }

  static toEntities(response) {
    return response.data.map((item) => this.toEntity(item))
  }
}
