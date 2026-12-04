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

    <Message
        v-if="notice"
        severity="warn"
    >{{ t(notice) }}</Message
    >
    <Message
        v-if="listError"
        severity="error"
    >{{ t(listError) }}</Message
    >

    <Card>
      <template #content>
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem">
          <SelectButton
              v-model="view"
              :options="viewOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
          />
          <Select
              v-if="view === 'history'"
              v-model="historyVehicleId"
              :options="vehicleOptions"
              option-label="display"
              option-value="id"
              :placeholder="t('incident.selectVehicle')"
              filter
              />
        </div>
        <IncidentTable
            :rows="rows"
            :loading="store.loading"
            :empty-message="emptyMessage"
            :show-resolution="view === 'history'"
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
          :incident-types="administration.incidentTypes"
          :saving="saving"
          :error-key="formError"
          @save="save"
          @cancel="dialog = false"
      />
    </Dialog>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'

import IncidentTable from '../components/IncidentTable.vue'
import IncidentForm from '../components/IncidentForm.vue'

import { useIncidentManagementStore } from '../../application/incident-management.store.js'
import { incidentErrorKey } from '../../infrastructure/incident-error.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useAdministrationStore } from '@/administration/application/administration.store.js'
import { useUserAccessStore } from '@/user-access/application/user-access.store.js'

const { t } = useI18n({ useScope: 'global' })
const router = useRouter()

const store = useIncidentManagementStore()
const fleet = useFleetManagementStore()
const administration = useAdministrationStore()
const auth = useUserAccessStore()

const view = ref('active')
const historyVehicleId = ref(null)
const dialog = ref(false)
const selected = ref(null)
const saving = ref(false)
const formError = ref('')
const listError = ref('')
const notice = ref('')

onMounted(async () => {
  load()
  try {
    await Promise.all([fleet.fetchVehicles(auth.user?.fleetId), administration.fetchAll()])
  } catch (error) {
    listError.value = incidentErrorKey(error)
  }
})

watch([view, historyVehicleId], load)

async function load() {
  listError.value = ''
  try {
    await store.fetchList(view.value, historyVehicleId.value)
  } catch (error) {
    listError.value = incidentErrorKey(error)
  }
}

const viewOptions = computed(() =>
    ['active', 'all'].map((value) => ({ value, label: t(`incident.${value}`) }))
)

const vehicleOptions = computed(() =>
    fleet.vehicles.map((v) => ({
      ...v,
      display: `${v.plateNumber} · ${v.brand} ${v.model}`
    }))
)

const emptyMessage = computed(() => {
  if (view.value === 'active') return t('incident.noActive')
  if (view.value === 'all') return t('incident.noIncidents')
  return historyVehicleId.value ? t('incident.noHistory') : t('incident.selectVehicle')
})

const rows = computed(() =>
    store.listed.map((x) => ({
      ...x,
      vehicleLabel: vehicleOptions.value.find((v) => v.id === x.vehicleId)?.display || x.vehicleId,
      typeLabel:
          administration.incidentTypes.find((type) => type.id === x.incidentTypeId)?.name ||
          t('incident.unclassified')
    }))
)

function open(x) {
  selected.value = x ? { ...x } : null
  formError.value = ''
  notice.value = ''
  dialog.value = true
}

async function save(form, photo) {
  saving.value = true
  formError.value = ''
  try {
    const incident = await store.saveIncident(form)
    if (photo) {
      try {
        await store.addEvidence({ incidentId: incident.id, fileUrl: photo, description: null })
      } catch {
        // The report already exists: closing the dialog avoids reporting it twice.
        notice.value = 'incident.photoNotSaved'
      }
    }
    dialog.value = false
    await load()
  } catch (error) {
    formError.value = incidentErrorKey(error)
  } finally {
    saving.value = false
  }
}
</script>
