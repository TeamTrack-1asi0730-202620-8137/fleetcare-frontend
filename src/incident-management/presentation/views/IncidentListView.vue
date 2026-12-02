<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('incident.title') }}</h1>
        <p>{{ t('incident.subtitle') }}</p>
      </div>

      <Button
        :label="t('incident.new')"
        icon="pi pi-plus"
        @click="open(null)"
      />
    </div>

    <Card>
      <template #content>
        <IncidentTable
          :rows="rows"
          :loading="store.loading"
          @details="(x) => router.push(`/incidents/${x.id}`)"
          @edit="open"
        />
      </template>
    </Card>

    <Dialog
      v-model:visible="dialog"
      modal
      :header="selected?.id ? t('common.edit') : t('incident.new')"
      :style="{ width: 'min(720px,96vw)' }"
    >
      <IncidentForm
        :incident="selected"
        :vehicles="vehicleOptions"
        :drivers="driverOptions"
        :incident-types="incidentTypeOptions"
        @save="save"
        @cancel="dialog = false"
      />
    </Dialog>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'

import IncidentTable from '../components/IncidentTable.vue'
import IncidentForm from '../components/IncidentForm.vue'

import { useIncidentManagementStore } from '../../application/incident-management.store.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useAdministrationStore } from '@/administration/application/administration.store.js'

const { t } = useI18n({ useScope: 'global' })
const router = useRouter()

const store = useIncidentManagementStore()
const fleet = useFleetManagementStore()
const administration = useAdministrationStore()

const dialog = ref(false)
const selected = ref(null)

onMounted(async () => {
  await Promise.all([
    store.fetchIncidents(),
    fleet.fetchVehicles(),
    administration.fetchDrivers(),
    administration.fetchIncidentTypes()
  ])
})

const vehicleOptions = computed(() =>
  fleet.vehicles.map((v) => ({
    ...v,
    display: `${v.plateNumber} · ${v.brand} ${v.model}`
  }))
)

const driverOptions = computed(() =>
  administration.drivers
    .filter((driver) => driver.active)
    .map((driver) => ({
      ...driver,
      display: `${driver.firstName} ${driver.lastName}`
    }))
)

const incidentTypeOptions = computed(() =>
  administration.incidentTypes.map((type) => ({
    ...type,
    display: type.name
  }))
)

const rows = computed(() =>
  store.incidents.map((x) => ({
    ...x,

    vehicleLabel: vehicleOptions.value.find((v) => v.id === x.vehicleId)?.display || x.vehicleId,

    driverLabel: driverOptions.value.find((d) => d.id === x.driverId)?.display || x.driverId || '-',

    incidentTypeLabel:
      incidentTypeOptions.value.find((type) => type.id === x.incidentTypeId)?.display ||
      x.incidentTypeId ||
      '-'
  }))
)

function open(x) {
  selected.value = x ? { ...x } : null
  dialog.value = true
}

async function save(x) {
  await store.saveIncident(x)
  dialog.value = false
}
</script>
