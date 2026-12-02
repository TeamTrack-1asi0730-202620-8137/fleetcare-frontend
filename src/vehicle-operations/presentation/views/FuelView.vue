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
        @click="dialog = true"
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

          <Column
            field="liters"
            :header="t('operations.liters')"
          />

          <Column
            field="totalCost"
            :header="t('operations.totalCost')"
          />

          <Column
            field="mileage"
            :header="t('operations.mileage')"
          />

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
        :drivers="driverOptions"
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

import FuelForm from '../components/FuelForm.vue'

import { useVehicleOperationsStore } from '../../application/vehicle-operations.store.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useAdministrationStore } from '@/administration/application/administration.store.js'

const { t } = useI18n({ useScope: 'global' })

const store = useVehicleOperationsStore()
const fleet = useFleetManagementStore()
const administration = useAdministrationStore()

const dialog = ref(false)

onMounted(async () => {
  await Promise.all([store.fetchAll(), fleet.fetchVehicles(), administration.fetchDrivers()])
})

const vehicleOptions = computed(() =>
  fleet.vehicles.map((vehicle) => ({
    ...vehicle,
    display: `${vehicle.plateNumber} · ${vehicle.brand} ${vehicle.model}`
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

const rows = computed(() =>
  store.fuelRecords.map((record) => ({
    ...record,
    vehicleLabel:
      vehicleOptions.value.find((vehicle) => vehicle.id === record.vehicleId)?.display ||
      record.vehicleId
  }))
)

async function save(record) {
  await store.addFuel(record)
  dialog.value = false
}
</script>
