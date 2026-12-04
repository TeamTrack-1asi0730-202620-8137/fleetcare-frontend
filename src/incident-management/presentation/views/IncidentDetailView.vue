
<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('incident.detail') }} #{{ route.params.id }}</h1>
        <p>{{ incident?.title }}</p>
      </div>
      <Button
          icon="pi pi-arrow-left"
          severity="secondary"
          :label="t('incident.title')"
          @click="router.push('/incidents')"
      />
    </div>

    <Message
        v-if="errorKey"
        severity="error"
    >{{ t(errorKey) }}</Message
    >

    <Card v-if="incident">
      <template #content>
        <div class="detail-grid">
          <div>
            <span>{{ t('common.vehicle') }}</span
            ><strong>{{ vehicleLabel }}</strong>
          </div>
          <div>
            <span>{{ t('common.status') }}</span
            ><StatusTag :status="incident.status" />
          </div>
          <div>
            <span>{{ t('incident.type') }}</span
            ><strong>{{ typeLabel }}</strong>
          </div>
          <div>
            <span>{{ t('incident.severity') }}</span
            ><SeverityTag :severity="incident.severity" />
          </div>
          <div class="full">
            <span>{{ t('incident.description') }}</span
            ><strong>{{ incident.description }}</strong>
          </div>
          <div class="full">
            <span>{{ t('incident.address') }}</span
            ><strong>{{ incident.address || '—' }}</strong>
          </div>
          <div v-if="hasCoordinates">
            <span>{{ t('incident.coordinates') }}</span
            ><strong>{{ incident.latitude }}, {{ incident.longitude }}</strong>
            <a
                :href="mapUrl"
                target="_blank"
                rel="noopener noreferrer"
            >{{ t('incident.viewMap') }}</a
            >
          </div>
          <div>
            <span>{{ t('incident.reportedBy') }}</span
            ><strong>{{ reporterName }}</strong>
          </div>
          <div>
            <span>{{ t('incident.reportedAt') }}</span
            ><strong>{{ fmt(incident.reportedAt) }}</strong>
          </div>
          <div v-if="incident.resolvedAt">
            <span>{{ t('incident.resolvedAt') }}</span
            ><strong>{{ fmt(incident.resolvedAt) }}</strong>
          </div>
          <div>
            <span>{{ t('incident.updatedAt') }}</span
            ><strong>{{ fmt(incident.updatedAt) }}</strong>
          </div>
          <div
              v-if="incident.resolution"
              class="full"
          >
            <span>{{ t('incident.resolution') }}</span
            ><strong>{{ incident.resolution }}</strong>
          </div>
        </div>

        <div class="evidence-box">
          <h3>{{ t('incident.evidence') }}</h3>
          <div
              v-if="store.evidences.length"
              style="display: flex; flex-wrap: wrap; gap: 1rem"
          >
            <figure
                v-for="e in store.evidences"
                :key="e.id"
                style="margin: 0; max-width: 240px"
            >
              <img
                  v-if="isImage(e.fileUrl)"
                  :src="e.fileUrl"
                  :alt="e.description || t('incident.evidence')"
                  style="width: 100%; border-radius: 8px"
              />
              <span v-else>{{ e.fileUrl }}</span>
              <figcaption>{{ e.description }}</figcaption>
            </figure>
          </div>
          <p v-else>{{ t('incident.noEvidence') }}</p>

          <div class="form-grid">
            <input
                ref="fileInput"
                type="file"
                accept="image/*"
                :aria-label="t('incident.choosePhoto')"
                @change="pickPhoto"
            />
            <InputText
                v-model="evidenceDescription"
                maxlength="500"
                :placeholder="t('incident.description')"
            />
            <Button
                icon="pi pi-paperclip"
                :label="t('incident.addEvidence')"
                :disabled="!photo"
                :loading="attaching"
                @click="attach"
            />
          </div>
        </div>
      </template>
    </Card>
  </section>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import StatusTag from '@/shared/presentation/components/StatusTag.vue'
import SeverityTag from '../components/SeverityTag.vue'
import { useIncidentManagementStore } from '../../application/incident-management.store.js'
import { INCIDENT_STATUSES } from '../../domain/model/incident-options.js'
import { incidentErrorKey } from '../../infrastructure/incident-error.js'
import { toEvidenceImage } from '../../infrastructure/evidence-image.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useAdministrationStore } from '@/administration/application/administration.store.js'
import { useUserAccessStore } from '@/user-access/application/user-access.store.js'

const { t } = useI18n({ useScope: 'global' })
const route = useRoute()
const router = useRouter()
const store = useIncidentManagementStore()
const fleet = useFleetManagementStore()
const administration = useAdministrationStore()
const users = useUserAccessStore()

const incident = ref(null)
const status = ref(null)
const resolution = ref('')
const errorKey = ref('')
const saving = ref(false)
const attaching = ref(false)
const photo = ref(null)
const fileInput = ref(null)
const evidenceDescription = ref('')

onMounted(async () => {
  try {
    show(await store.getIncident(route.params.id))
    // Only the labels depend on these, so a failure here must not hide the incident.
    await Promise.allSettled([
      store.fetchEvidences(incident.value.id),
      fleet.fetchVehicles(users.user?.fleetId),
      administration.fetchAll(),
      users.fetchUsers()
    ])
  } catch (error) {
    errorKey.value = incidentErrorKey(error)
  }
})

function show(value) {
  incident.value = value
  status.value = value.status
  resolution.value = value.resolution || ''
}

async function saveStatus() {
  if (status.value === 'resolved' && !resolution.value.trim()) {
    errorKey.value = 'incident.errors.resolutionRequired'
    return
  }
  saving.value = true
  errorKey.value = ''
  try {
    const solution = status.value === 'resolved' ? resolution.value.trim() : null
    show(await store.changeStatus(incident.value.id, status.value, solution))
  } catch (error) {
    errorKey.value = incidentErrorKey(error)
  } finally {
    saving.value = false
  }
}

async function pickPhoto(event) {
  photo.value = null
  const file = event.target.files?.[0]
  if (!file) return
  try {
    photo.value = await toEvidenceImage(file)
    errorKey.value = ''
  } catch {
    errorKey.value = 'incident.errors.invalidEvidence'
  }
}

async function attach() {
  attaching.value = true
  errorKey.value = ''
  try {
    await store.addEvidence({
      incidentId: incident.value.id,
      fileUrl: photo.value,
      description: evidenceDescription.value.trim() || null
    })
    photo.value = null
    evidenceDescription.value = ''
    fileInput.value.value = ''
  } catch (error) {
    errorKey.value = incidentErrorKey(error)
  } finally {
    attaching.value = false
  }
}

const canManage = computed(() => ['fleet_manager', 'admin'].includes(users.user?.role))
const statusOptions = computed(() => {
  const labels = {
    reported: 'incident.reported',
    under_review: 'incident.underReview',
    resolved: 'incident.resolved'
  }
  return INCIDENT_STATUSES.map((value) => ({ value, label: t(labels[value]) }))
})
const vehicleLabel = computed(() => {
  const v = fleet.vehicles.find((x) => x.id === incident.value?.vehicleId)
  return v ? `${v.plateNumber} · ${v.brand} ${v.model}` : incident.value?.vehicleId
})
const typeLabel = computed(
    () =>
        administration.incidentTypes.find((x) => x.id === incident.value?.incidentTypeId)?.name ||
        t('incident.unclassified')
)
const reporterName = computed(() => {
  const u = users.users.find((x) => x.id === incident.value?.reportedByUserId)
  return u ? `${u.firstName} ${u.lastName}` : '—'
})
const hasCoordinates = computed(
    () => incident.value?.latitude != null && incident.value?.longitude != null
)
const mapUrl = computed(
    () => `https://www.google.com/maps?q=${incident.value?.latitude},${incident.value?.longitude}`
)
const isImage = (url) => /^(data:image\/|https?:\/\/)/.test(url)
const fmt = (d) => (d ? new Date(d).toLocaleString() : '—')
</script>
