<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('operations.fuel') }}</h1>
        <p>{{ t('operations.subtitle') }}</p>
      </div>

      <Button
        :label="t('operations.newFuel')"
        icon="pi pi-plus"
        @click="openDialog"
      />
    </div>

    <div class="toolbar-row">
      <Select
        v-model="filterVehicleId"
        :options="vehicleFilterOptions"
        option-label="display"
        option-value="id"
        class="filter-select"
      />
      <DatePicker
        v-model="fromDate"
        :placeholder="t('operations.fromDate')"
        show-button-bar
      />
      <DatePicker
        v-model="toDate"
        :placeholder="t('operations.toDate')"
        show-button-bar
      />
      <Button
        :label="t('common.filter')"
        icon="pi pi-search"
        @click="applyFilters"
      />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="rows"
          :loading="store.loading"
          paginator
          :rows="10"
        >
          <Column
            field="vehicleLabel"
            :header="t('common.vehicle')"
          />

          <Column :header="t('operations.liters')">
            <template #body="{ data }"> {{ Number(data.liters).toFixed(2) }} L </template>
          </Column>

          <Column :header="t('operations.totalCost')">
            <template #body="{ data }"> S/ {{ Number(data.totalCost).toFixed(2) }} </template>
          </Column>

          <Column :header="t('operations.mileage')">
            <template #body="{ data }"> {{ Number(data.mileage).toLocaleString() }} km </template>
          </Column>

          <Column
            field="fueledAt"
            :header="t('common.date')"
          >
            <template #body="{ data }">
              {{ new Date(data.fueledAt).toLocaleString() }}
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog
      v-model:visible="dialog"
      modal
      :header="t('operations.newFuel')"
      :style="{ width: 'min(650px,95vw)' }"
    >
      <FuelForm
        :vehicles="vehicleOptions"
        :error-message="formError"
        @save="save"
        @cancel="dialog = false"
      />
    </Dialog>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import FuelForm from '../components/FuelForm.vue'
import { useVehicleOperationsStore } from '../../application/vehicle-operations.store.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useUserAccessStore } from '@/user-access/application/user-access.store.js'

const { t } = useI18n({ useScope: 'global' })
const store = useVehicleOperationsStore()
const fleet = useFleetManagementStore()
const auth = useUserAccessStore()

const dialog = ref(false)
const formError = ref('')
const filterVehicleId = ref(null)
const fromDate = ref(null)
const toDate = ref(null)

const vehicleOptions = computed(() =>
  fleet.vehicles.map((vehicle) => ({
    ...vehicle,
    display: `${vehicle.plateNumber} · ${vehicle.brand} ${vehicle.model}`
  }))
)

const vehicleFilterOptions = computed(() => [
  { id: null, display: t('maintenance.allVehicles') },
  ...vehicleOptions.value
])

const rows = computed(() =>
  store.fuelRecords.map((record) => ({
    ...record,
    vehicleLabel:
      vehicleOptions.value.find((vehicle) => vehicle.id === record.vehicleId)?.display ||
      record.vehicleId
  }))
)

async function applyFilters() {
  await store.fetchFuel({
    vehicleId: filterVehicleId.value,
    from: fromDate.value ? fromDate.value.toISOString() : null,
    to: toDate.value ? toDate.value.toISOString() : null
  })
}

function openDialog() {
  formError.value = ''
  dialog.value = true
}

async function save(record) {
  formError.value = ''
  try {
    await store.addFuel(record)
    dialog.value = false
  } catch (error) {
    formError.value = error.message
  }
}

onMounted(async () => {
  await Promise.all([store.fetchFuel(), fleet.fetchVehicles(auth.user?.fleetId)])
})
</script>
