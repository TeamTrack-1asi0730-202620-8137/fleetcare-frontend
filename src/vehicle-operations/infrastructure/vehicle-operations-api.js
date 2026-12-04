import { BaseApi } from '@/shared/infrastructure/base-api.js'
import { BaseEndpoint } from '@/shared/infrastructure/base-endpoint.js'

export class VehicleOperationsApi extends BaseApi {
  #mileage
  #fuel

  constructor() {
    super()
    this.#mileage = new BaseEndpoint(this, '/mileageRecords')
    this.#fuel = new BaseEndpoint(this, '/fuelRecords')
  }

  getMileage(params = {}) {
    return this.#mileage.getAll(params)
  }

  createMileage(resource) {
    return this.#mileage.create(resource)
  }

  getFuel(params = {}) {
    return this.#fuel.getAll(params)
  }

  createFuel(resource) {
    return this.#fuel.create(resource)
  }

  getVehicleDistance(vehicleId, params = {}) {
    return this.http.get(`/vehicles/${vehicleId}/operations/distance`, { params })
  }

  getVehicleFuelConsumption(vehicleId, params = {}) {
    return this.http.get(`/vehicles/${vehicleId}/operations/fuel-consumption`, { params })
  }

  getVehicleFuelCost(vehicleId, params = {}) {
    return this.http.get(`/vehicles/${vehicleId}/operations/fuel-cost`, { params })
  }

  getVehicleFuelEfficiency(vehicleId, params = {}) {
    return this.http.get(`/vehicles/${vehicleId}/operations/fuel-efficiency`, { params })
  }

  getVehicleSummary(vehicleId, params = {}) {
    return this.http.get(`/vehicles/${vehicleId}/operations/summary`, { params })
  }

  getFleetEfficiencyComparison(fleetId, params = {}) {
    return this.http.get(`/fleets/${fleetId}/fuel-efficiency/comparison`, { params })
  }
}
