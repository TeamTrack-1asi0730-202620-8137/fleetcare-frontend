import { defineStore } from 'pinia'
import { ref } from 'vue'
import { IncidentManagementApi } from '@/incident-management/infrastructure/incident-management-api.js'
import { DashboardOverviewApi } from '../infrastructure/dashboard-overview-api.js'
const api = new DashboardOverviewApi()
const incidentApi = new IncidentManagementApi()
export const useDashboardOverviewStore = defineStore('dashboard-overview', () => {
  const summary = ref({
    vehicles: 0,
    upcomingMaintenance: 0,
    recentInspections: 0
  })
  const loading = ref(false)
  const activeIncidents = ref([])
  const loadingIncidents = ref(false)
  const incidentsLoadFailed = ref(false)
  let latestIncidentsRequest = 0

  async function load(fleetId) {
    loading.value = true
    try {
      const [vehicles, inspections, plans] = await Promise.all([
        api.getVehicles(fleetId ? { fleetId } : {}),
        api.getInspections(),
        api.getPlans()
      ])
      summary.value = {
        vehicles: vehicles.data.length,
        upcomingMaintenance: plans.data.filter(
          (plan) => plan.status === 'upcoming' || plan.status === 'overdue'
        ).length,
        recentInspections: inspections.data.filter(
          (inspection) => Date.now() - new Date(inspection.inspectionDate).getTime() < 7 * 86400000
        ).length
      }
    } finally {
      loading.value = false
    }
  }

  async function loadActiveIncidents() {
    const request = ++latestIncidentsRequest
    activeIncidents.value = []
    incidentsLoadFailed.value = false
    loadingIncidents.value = true

    try {
      const { data } = await incidentApi.getActiveIncidents()
      if (!Array.isArray(data)) throw new TypeError('Expected a list of active incidents')
      if (request === latestIncidentsRequest) activeIncidents.value = data
    } catch {
      if (request === latestIncidentsRequest) incidentsLoadFailed.value = true
    } finally {
      if (request === latestIncidentsRequest) loadingIncidents.value = false
    }
  }

  return {
    summary,
    loading,
    load,
    activeIncidents,
    loadingIncidents,
    incidentsLoadFailed,
    loadActiveIncidents
  }
})
