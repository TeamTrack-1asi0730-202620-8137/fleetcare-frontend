import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { AdministrationApi } from '../infrastructure/administration-api.js'
import { DriverAssembler } from '../infrastructure/driver.assembler.js'
import { WorkshopAssembler } from '../infrastructure/workshop.assembler.js'
import { VehicleTypeAssembler } from '../infrastructure/vehicle-type.assembler.js'
import { IncidentTypeAssembler } from '../infrastructure/incident-type.assembler.js'

const api = new AdministrationApi()

export const useAdministrationStore = defineStore('administration', () => {
  const drivers = ref([])
  const workshops = ref([])
  const vehicleTypes = ref([])
  const incidentTypes = ref([])
  const loading = ref(false)
  const error = ref(null)

  const activeDrivers = computed(() => drivers.value.filter((driver) => driver.active))

  async function run(operation) {
    loading.value = true
    error.value = null
    try {
      return await operation()
    } catch (exception) {
      error.value = exception
      throw exception
    } finally {
      loading.value = false
    }
  }

  async function fetchAll() {
    await run(async () => {
      const [driversResponse, workshopsResponse, vehicleTypesResponse, incidentTypesResponse] =
        await Promise.all([
          api.getDrivers(),
          api.getWorkshops(),
          api.getVehicleTypes(),
          api.getIncidentTypes()
        ])

      drivers.value = DriverAssembler.toEntities(driversResponse)
      workshops.value = WorkshopAssembler.toEntities(workshopsResponse)
      vehicleTypes.value = VehicleTypeAssembler.toEntities(vehicleTypesResponse)
      incidentTypes.value = IncidentTypeAssembler.toEntities(incidentTypesResponse)
    })
  }

  async function fetchDrivers(params = {}) {
    return run(async () => {
      drivers.value = DriverAssembler.toEntities(await api.getDrivers(params))
      return drivers.value
    })
  }

  async function saveDriver(resource) {
    return run(async () => {
      const now = new Date().toISOString()
      const payload = {
        ...resource,
        fleetId: Number(resource.fleetId),
        active: resource.active ?? true,
        createdAt: resource.createdAt ?? now,
        updatedAt: now
      }
      const response = payload.id
        ? await api.updateDriver(payload)
        : await api.createDriver(payload)
      const entity = DriverAssembler.toEntity(response.data)
      upsert(drivers.value, entity)
      return entity
    })
  }

  async function setDriverActive(id, active) {
    return run(async () => {
      const response = await api.patchDriver(id, {
        active,
        updatedAt: new Date().toISOString()
      })
      const entity = DriverAssembler.toEntity(response.data)
      upsert(drivers.value, entity)
      return entity
    })
  }

  async function saveWorkshop(resource) {
    return saveCatalog(
      resource,
      api.createWorkshop.bind(api),
      api.updateWorkshop.bind(api),
      WorkshopAssembler,
      workshops
    )
  }

  async function saveVehicleType(resource) {
    return saveCatalog(
      resource,
      api.createVehicleType.bind(api),
      api.updateVehicleType.bind(api),
      VehicleTypeAssembler,
      vehicleTypes
    )
  }

  async function saveIncidentType(resource) {
    return saveCatalog(
      resource,
      api.createIncidentType.bind(api),
      api.updateIncidentType.bind(api),
      IncidentTypeAssembler,
      incidentTypes
    )
  }

  async function saveCatalog(resource, create, update, assembler, collection) {
    return run(async () => {
      const now = new Date().toISOString()
      const payload = {
        ...resource,
        createdAt: resource.createdAt ?? now,
        updatedAt: now
      }
      const response = payload.id ? await update(payload) : await create(payload)
      const entity = assembler.toEntity(response.data)
      upsert(collection.value, entity)
      return entity
    })
  }

  function upsert(collection, entity) {
    const index = collection.findIndex((item) => String(item.id) === String(entity.id))
    if (index >= 0) collection[index] = entity
    else collection.push(entity)
  }

  return {
    drivers,
    workshops,
    vehicleTypes,
    incidentTypes,
    activeDrivers,
    loading,
    error,
    fetchAll,
    fetchDrivers,
    saveDriver,
    setDriverActive,
    saveWorkshop,
    saveVehicleType,
    saveIncidentType
  }
})
