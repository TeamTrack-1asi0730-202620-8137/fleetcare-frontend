import { BaseApi } from '@/shared/infrastructure/base-api.js'
import { BaseEndpoint } from '@/shared/infrastructure/base-endpoint.js'
export class IncidentManagementApi extends BaseApi {
  #incidents
  #evidences
  constructor() {
    super()
    this.#incidents = new BaseEndpoint(this, '/incidents')
    this.#evidences = new BaseEndpoint(this, '/incidentEvidences')
  }
  getIncidents(p = {}) {
    return this.#incidents.getAll(p)
  }
  getActiveIncidents() {
    return this.http.get('/incidents/active')
  }
  getIncidentHistory(vehicleId) {
    return this.http.get('/incidents/history', { params: { vehicleId } })
  }
  getIncident(id) {
    return this.#incidents.getById(id)
  }
  createIncident(r) {
    return this.#incidents.create(r)
  }
  // updateIncident(r) {
  //   return this.#incidents.update(r.id, r)
  // }

  updateIncident(id, resource) {
    return this.#incidents.update(id, resource)
  }
  changeIncidentStatus(id, resource) {
    return this.http.patch(`/incidents/${id}/status`, resource)
  }
  getEvidences(incidentId) {
    return this.#evidences.getAll({ incidentId })
  }
  createEvidence(resource) {
    return this.#evidences.create(resource)
  }
}
