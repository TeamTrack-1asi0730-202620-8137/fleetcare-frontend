import { defineStore } from 'pinia'
import { ref } from 'vue'
import { VehicleOperationsApi } from '../infrastructure/vehicle-operations-api.js'
import { MileageRecordAssembler } from '../infrastructure/mileage-record.assembler.js'
import { FuelRecordAssembler } from '../infrastructure/fuel-record.assembler.js'

const api = new VehicleOperationsApi()

function extractErrorMessage(error, fallback = 'Ocurrió un error al procesar la solicitud.') {
  return error?.response?.data?.message || error?.message || fallback
}

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== null && value !== undefined && value !== ''
    )
  )
}

export const useVehicleOperationsStore = defineStore('vehicle-operations', () => {
  const mileageRecords = ref([])
  const fuelRecords = ref([])
  const vehicleSummary = ref(null)
  const fleetComparison = ref(null)
  const loading = ref(false)
  const analyticsLoading = ref(false)
  const errorMessage = ref('')

  async function fetchMileage(params = {}) {
    loading.value = true
    errorMessage.value = ''
    try {
      mileageRecords.value = MileageRecordAssembler.toEntities(
        await api.getMileage(cleanParams(params))
      )
    } catch (error) {
      errorMessage.value = extractErrorMessage(error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchFuel(params = {}) {
    loading.value = true
    errorMessage.value = ''
    try {
      fuelRecords.value = FuelRecordAssembler.toEntities(await api.getFuel(cleanParams(params)))
    } catch (error) {
      errorMessage.value = extractErrorMessage(error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function fetchAll(params = {}) {
    loading.value = true
    errorMessage.value = ''
    try {
      const query = cleanParams(params)
      const [mileageRes, fuelRes] = await Promise.all([api.getMileage(query), api.getFuel(query)])
      mileageRecords.value = MileageRecordAssembler.toEntities(mileageRes)
      fuelRecords.value = FuelRecordAssembler.toEntities(fuelRes)
    } catch (error) {
      errorMessage.value = extractErrorMessage(error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function addMileage(record) {
    errorMessage.value = ''
    try {
      const now = new Date().toISOString()
      const payload = {
        vehicleId: record.vehicleId,
        mileage: record.mileage,
        recordedAt: record.recordedAt || now,
        createdAt: now
      }
      const entity = MileageRecordAssembler.toEntity((await api.createMileage(payload)).data)
      mileageRecords.value.unshift(entity)
      return entity
    } catch (error) {
      const message = extractErrorMessage(error)
      errorMessage.value = message
      throw new Error(message)
    }
  }

  async function addFuel(record) {
    errorMessage.value = ''
    try {
      const now = new Date().toISOString()
      const payload = {
        vehicleId: record.vehicleId,
        mileage: record.mileage,
        liters: record.liters,
        totalCost: record.totalCost,
        fueledAt: record.fueledAt || now,
        createdAt: now
      }
      const entity = FuelRecordAssembler.toEntity((await api.createFuel(payload)).data)
      fuelRecords.value.unshift(entity)
      return entity
    } catch (error) {
      const message = extractErrorMessage(error)
      errorMessage.value = message
      throw new Error(message)
    }
  }

  async function fetchVehicleSummary(vehicleId, params = {}) {
    if (!vehicleId) {
      vehicleSummary.value = null
      return null
    }
    analyticsLoading.value = true
    errorMessage.value = ''
    try {
      const response = await api.getVehicleSummary(vehicleId, cleanParams(params))
      vehicleSummary.value = response.data
      return response.data
    } catch (error) {
      vehicleSummary.value = null
      errorMessage.value = extractErrorMessage(error)
      throw error
    } finally {
      analyticsLoading.value = false
    }
  }

  async function fetchFleetComparison(fleetId, params = {}) {
    if (!fleetId) {
      fleetComparison.value = null
      return null
    }
    analyticsLoading.value = true
    errorMessage.value = ''
    try {
      const response = await api.getFleetEfficiencyComparison(fleetId, cleanParams(params))
      fleetComparison.value = response.data
      return response.data
    } catch (error) {
      fleetComparison.value = null
      errorMessage.value = extractErrorMessage(error)
      throw error
    } finally {
      analyticsLoading.value = false
    }
  }

  return {
    mileageRecords,
    fuelRecords,
    vehicleSummary,
    fleetComparison,
    loading,
    analyticsLoading,
    errorMessage,
    fetchMileage,
    fetchFuel,
    fetchAll,
    addMileage,
    addFuel,
    fetchVehicleSummary,
    fetchFleetComparison
  }
})
