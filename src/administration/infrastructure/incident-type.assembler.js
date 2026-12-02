import { IncidentType } from '../domain/model/incident-type.entity.js'

export class IncidentTypeAssembler {
  static toEntity(resource) {
    return new IncidentType(resource)
  }

  static toEntities(response) {
    return response.data.map((item) => this.toEntity(item))
  }
}
