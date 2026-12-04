<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('operations.title') }}</h1>
        <p>{{ t('operations.subtitle') }}</p>
      </div>
    </div>

    <div class="module-grid">
      <Card
        class="module-card"
        @click="router.push('/operations/mileage')"
      >
        <template #content>
          <i class="pi pi-gauge module-icon"></i>
          <h2>{{ t('operations.mileage') }}</h2>
          <p>{{ mileageCount }} {{ t('operations.records') }}</p>
        </template>
      </Card>

      <Card
        class="module-card"
        @click="router.push('/operations/fuel')"
      >
        <template #content>
          <i class="pi pi-chart-bar module-icon"></i>
          <h2>{{ t('operations.fuel') }}</h2>
          <p>{{ fuelCount }} {{ t('operations.records') }}</p>
        </template>
      </Card>
    </div>

    <Card class="mt-4">
      <template #title>{{ t('operations.analyticsTitle') }}</template>
      <template #content>
        <div class="toolbar-row">
          <Select
            v-model="selectedVehicleId"
            :options="vehicleOptions"
            option-label="display"
            option-value="id"
            :placeholder="t('operations.selectVehicle')"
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
            :loading="store.analyticsLoading"
            @click="loadAnalytics"
          />
          <Button
            severity="secondary"
            :label="t('operations.clearFilters')"
            icon="pi pi-times"
            @click="resetFilters"
          />
        </div>

        <Message
          v-if="store.errorMessage"
          severity="error"
          style="margin-bottom: 1rem"
        >
          {{ store.errorMessage }}
        </Message>

        <div
          v-if="store.vehicleSummary"
          class="stats-grid mt-4"
        >
          <Card>
            <template #content>
              <span>{{ t('operations.distanceKm') }}</span>
              <strong>{{ Number(store.vehicleSummary.distanceKm).toFixed(1) }} km</strong>
            </template>
          </Card>
          <Card>
            <template #content>
              <span>{{ t('operations.fuelConsumed') }}</span>
              <strong>{{ Number(store.vehicleSummary.totalLiters).toFixed(2) }} L</strong>
            </template>
          </Card>
          <Card>
            <template #content>
              <span>{{ t('operations.fuelExpense') }}</span>
              <strong>S/ {{ Number(store.vehicleSummary.totalCost).toFixed(2) }}</strong>
            </template>
          </Card>
          <Card>
            <template #content>
              <span>{{ t('operations.fuelEfficiency') }}</span>
              <strong v-if="store.vehicleSummary.hasSufficientEfficiencyData">
                {{ Number(store.vehicleSummary.fuelEfficiencyKmPerLiter).toFixed(2) }} km/L
              </strong>
              <strong v-else>—</strong>
              <small v-if="store.vehicleSummary.efficiencyMessage">
                {{ store.vehicleSummary.efficiencyMessage }}
              </small>
            </template>
          </Card>
        </div>
      </template>
    </Card>

    <Card
      v-if="store.fleetComparison"
      class="mt-4"
    >
      <template #title>{{ t('operations.fleetComparisonTitle') }}</template>
      <template #content>
        <DataTable
          :value="store.fleetComparison.vehicles"
          :loading="store.analyticsLoading"
          paginator
          :rows="10"
        >
          <Column
            field="plateNumber"
            :header="t('fleet.plate')"
          />
          <Column :header="t('common.vehicle')">
            <template #body="{ data }"> {{ data.brand }} {{ data.model }} </template>
          </Column>
          <Column :header="t('operations.distanceKm')">
            <template #body="{ data }"> {{ Number(data.distanceKm).toFixed(1) }} km </template>
          </Column>
          <Column :header="t('operations.fuelConsumed')">
            <template #body="{ data }"> {{ Number(data.consideredLiters).toFixed(2) }} L </template>
          </Column>
          <Column :header="t('operations.fuelEfficiency')">
            <template #body="{ data }">
              <strong v-if="data.hasSufficientData">
                {{ Number(data.efficiencyKmPerLiter).toFixed(2) }} km/L
              </strong>
              <span v-else>{{ data.statusMessage }}</span>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Card from 'primevue/card'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Message from 'primevue/message'
import { useVehicleOperationsStore } from '../../application/vehicle-operations.store.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useUserAccessStore } from '@/user-access/application/user-access.store.js'

const { t } = useI18n({ useScope: 'global' })
const router = useRouter()
const store = useVehicleOperationsStore()
const fleet = useFleetManagementStore()
const auth = useUserAccessStore()

const selectedVehicleId = ref(null)
const fromDate = ref(null)
const toDate = ref(null)

const vehicleOptions = computed(() =>
  fleet.vehicles.map((vehicle) => ({
    ...vehicle,
    display: `${vehicle.plateNumber} · ${vehicle.brand} ${vehicle.model}`
  }))
)

const mileageCount = computed(() => store.mileageRecords.length)
const fuelCount = computed(() => store.fuelRecords.length)

function buildDateParams() {
  return {
    from: fromDate.value ? fromDate.value.toISOString() : null,
    to: toDate.value ? toDate.value.toISOString() : null
  }
}

async function loadAnalytics() {
  const params = buildDateParams()
  const tasks = []
  if (selectedVehicleId.value) {
    tasks.push(store.fetchVehicleSummary(selectedVehicleId.value, params))
  }
  if (auth.user?.fleetId) {
    tasks.push(store.fetchFleetComparison(auth.user.fleetId, params))
  }
  await Promise.allSettled(tasks)
}

async function resetFilters() {
  fromDate.value = null
  toDate.value = null
  await loadAnalytics()
}

onMounted(async () => {
  await Promise.all([store.fetchAll(), fleet.fetchVehicles(auth.user?.fleetId)])
  if (fleet.vehicles.length > 0) {
    selectedVehicleId.value = fleet.vehicles[0].id
  }
  await loadAnalytics()
})
</script>
