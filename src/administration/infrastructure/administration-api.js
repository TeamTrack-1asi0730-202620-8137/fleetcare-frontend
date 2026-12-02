import { BaseApi } from '@/shared/infrastructure/base-api.js'
import { BaseEndpoint } from '@/shared/infrastructure/base-endpoint.js'

export class AdministrationApi extends BaseApi {
  #drivers
  #workshops
  #vehicleTypes
  #incidentTypes

  constructor() {
    super()
    this.#drivers = new BaseEndpoint(this, '/drivers')
    this.#workshops = new BaseEndpoint(this, '/workshops')
    this.#vehicleTypes = new BaseEndpoint(this, '/vehicleTypes')
    this.#incidentTypes = new BaseEndpoint(this, '/incidentTypes')
  }

  getDrivers(params = {}) {
    return this.#drivers.getAll(params)
  }
  getDriver(id) {
    return this.#drivers.getById(id)
  }
  createDriver(resource) {
    return this.#drivers.create(resource)
  }
  updateDriver(resource) {
    return this.#drivers.update(resource.id, resource)
  }
  patchDriver(id, resource) {
    return this.#drivers.patch(id, resource)
  }

  getWorkshops(params = {}) {
    return this.#workshops.getAll(params)
  }
  getWorkshop(id) {
    return this.#workshops.getById(id)
  }
  createWorkshop(resource) {
    return this.#workshops.create(resource)
  }
  updateWorkshop(resource) {
    return this.#workshops.update(resource.id, resource)
  }

  getVehicleTypes(params = {}) {
    return this.#vehicleTypes.getAll(params)
  }
  getVehicleType(id) {
    return this.#vehicleTypes.getById(id)
  }
  createVehicleType(resource) {
    return this.#vehicleTypes.create(resource)
  }
  updateVehicleType(resource) {
    return this.#vehicleTypes.update(resource.id, resource)
  }

  getIncidentTypes(params = {}) {
    return this.#incidentTypes.getAll(params)
  }
  getIncidentType(id) {
    return this.#incidentTypes.getById(id)
  }
  createIncidentType(resource) {
    return this.#incidentTypes.create(resource)
  }
  updateIncidentType(resource) {
    return this.#incidentTypes.update(resource.id, resource)
  }
}
