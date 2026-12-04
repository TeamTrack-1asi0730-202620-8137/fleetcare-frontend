import { defineStore } from 'pinia'
import { ref } from 'vue'

import { IncidentManagementApi } from '../infrastructure/incident-management-api.js'
import { IncidentAssembler } from '../infrastructure/incident.assembler.js'
import { IncidentEvidenceAssembler } from '../infrastructure/incident-evidence.assembler.js'

const api = new IncidentManagementApi()

export const useIncidentManagementStore = defineStore('incident-management', () => {
  const incidents = ref([])
    const listed = ref([])
  const loading = ref(false)
  const evidences = ref([])
    let listRequest = 0

  async function fetchIncidents() {
   incidents.value = IncidentAssembler.toEntities(await api.getIncidents())
  }

    async function fetchList(view, vehicleId) {
        const request = ++listRequest
        listed.value = []

        if (view === 'history' && !vehicleId) {
            loading.value = false
            return
        }

        loading.value = true
        try {
            const response =
                view === 'active'
                    ? await api.getActiveIncidents()
                    : view === 'history'
                        ? await api.getIncidentHistory(vehicleId)
                        : await api.getIncidents()
            // Ignore the answer of a filter that is no longer selected.
            if (request === listRequest) listed.value = IncidentAssembler.toEntities(response)
        } finally {
            if (request === listRequest) loading.value = false
        }
    }

  async function getIncident(id) {
    return IncidentAssembler.toEntity((await api.getIncident(id)).data)
  }

  async function saveIncident(r) {
      const resource = {
          vehicleId: form.vehicleId ?? 0,
          incidentTypeId: form.incidentTypeId ?? 0,
          severity: form.severity,
          title: form.title,
          description: form.description,
          latitude: form.latitude ?? null,
          longitude: form.longitude ?? null,
          address: form.address || null,
          sourceInspectionId: form.sourceInspectionId ?? null
      }
      const response = form.id
          ? await api.updateIncident(form.id, resource)
          : await api.createIncident(resource)

      return IncidentAssembler.toEntity(response.data)
  }

    async function changeStatus(id, status, resolution = null) {
        return IncidentAssembler.toEntity(
            (await api.changeIncidentStatus(id, { status, resolution })).data
        )
    }

  async function fetchEvidences(incidentId) {
      evidences.value = []
    evidences.value = IncidentEvidenceAssembler.toEntities(await api.getEvidences({ incidentId }))
  }

  async function addEvidence(r) {
    const entity = IncidentEvidenceAssembler.toEntity(
      (
        await api.createEvidence(resource)
      ).data
    )

    evidences.value.push(entity)

    return entity
  }

  return {
    incidents,
      listed,
    loading,
    evidences,
    fetchIncidents,
    getIncident,
    saveIncident,
      changeStatus,
    fetchEvidences,
    addEvidence
  }
})
