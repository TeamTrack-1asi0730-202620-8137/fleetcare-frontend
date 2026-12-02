import { defineStore } from 'pinia'
import { ref } from 'vue'

import { IncidentManagementApi } from '../infrastructure/incident-management-api.js'
import { IncidentAssembler } from '../infrastructure/incident.assembler.js'
import { IncidentEvidenceAssembler } from '../infrastructure/incident-evidence.assembler.js'

const api = new IncidentManagementApi()

export const useIncidentManagementStore = defineStore('incident-management', () => {
  const incidents = ref([])
  const loading = ref(false)
  const evidences = ref([])

  async function fetchIncidents() {
    loading.value = true

    try {
      incidents.value = IncidentAssembler.toEntities(await api.getIncidents())
    } finally {
      loading.value = false
    }
  }

  async function getIncident(id) {
    const incident = incidents.value.find((i) => String(i.id) === String(id))

    return incident || IncidentAssembler.toEntity((await api.getIncident(id)).data)
  }

  async function saveIncident(r) {
    const now = new Date().toISOString()

    const payload = {
      vehicleId: r.vehicleId,
      driverId: r.driverId,
      incidentTypeId: r.incidentTypeId,
      sourceInspectionId: r.sourceInspectionId ?? null,
      title: r.title,
      description: r.description,
      status: r.status || 'reported',
      latitude: r.latitude ?? null,
      longitude: r.longitude ?? null,
      address: r.address ?? null
    }

    if (r.id) {
      const entity = IncidentAssembler.toEntity(
        (
          await api.updateIncident({
            ...payload,
            id: r.id,
            reportedAt: r.reportedAt,
            resolvedAt: r.resolvedAt,
            resolution: r.resolution,
            createdAt: r.createdAt,
            updatedAt: now
          })
        ).data
      )

      const index = incidents.value.findIndex((x) => String(x.id) === String(entity.id))

      if (index >= 0) {
        incidents.value[index] = entity
      }

      return entity
    }

    const entity = IncidentAssembler.toEntity(
      (
        await api.createIncident({
          ...payload,
          reportedAt: r.reportedAt || now,
          createdAt: now,
          updatedAt: now
        })
      ).data
    )

    incidents.value.unshift(entity)

    return entity
  }

  async function resolveIncident(id, resolution) {
    const now = new Date().toISOString()

    const entity = IncidentAssembler.toEntity(
      (
        await api.patchIncident(id, {
          status: 'resolved',
          resolution,
          resolvedAt: now,
          updatedAt: now
        })
      ).data
    )

    const index = incidents.value.findIndex((x) => String(x.id) === String(id))

    if (index >= 0) {
      incidents.value[index] = entity
    }

    return entity
  }

  async function fetchEvidences(incidentId) {
    evidences.value = IncidentEvidenceAssembler.toEntities(await api.getEvidences({ incidentId }))
  }

  async function addEvidence(r) {
    const entity = IncidentEvidenceAssembler.toEntity(
      (
        await api.createEvidence({
          ...r,
          createdAt: new Date().toISOString()
        })
      ).data
    )

    evidences.value.push(entity)

    return entity
  }

  return {
    incidents,
    loading,
    evidences,
    fetchIncidents,
    getIncident,
    saveIncident,
    resolveIncident,
    fetchEvidences,
    addEvidence
  }
})
