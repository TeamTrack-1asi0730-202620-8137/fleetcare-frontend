<template>
  <section>
    <div class="page-header administration-header">
      <div>
        <h1>{{ t('master.title') }}</h1>
        <p>{{ t('master.subtitle') }}</p>
      </div>
      <Button
        :label="currentCreateLabel"
        icon="pi pi-plus"
        @click="openCreate"
      />
    </div>

    <Message
      v-if="store.error"
      severity="error"
      :closable="false"
    >
      {{ errorMessage }}
    </Message>

    <Tabs v-model:value="activeTab">
      <TabList>
        <Tab value="drivers">{{ t('master.drivers') }}</Tab>
        <Tab value="workshops">{{ t('master.workshops') }}</Tab>
        <Tab value="vehicleTypes">{{ t('master.vehicleTypes') }}</Tab>
        <Tab value="incidentTypes">{{ t('master.incidentTypes') }}</Tab>
      </TabList>

      <TabPanels>
        <TabPanel value="drivers">
          <DriverTable
            :rows="store.drivers"
            :loading="store.loading"
            @edit="openEditDriver"
            @toggle-active="toggleDriverActive"
          />
        </TabPanel>

        <TabPanel value="workshops">
          <MasterDataTable
            :rows="store.workshops"
            :loading="store.loading"
            @edit="openEditCatalog('workshops', $event)"
          />
        </TabPanel>

        <TabPanel value="vehicleTypes">
          <MasterDataTable
            :rows="store.vehicleTypes"
            :loading="store.loading"
            @edit="openEditCatalog('vehicleTypes', $event)"
          />
        </TabPanel>

        <TabPanel value="incidentTypes">
          <MasterDataTable
            :rows="store.incidentTypes"
            :loading="store.loading"
            @edit="openEditCatalog('incidentTypes', $event)"
          />
        </TabPanel>
      </TabPanels>
    </Tabs>

    <Dialog
      v-model:visible="driverDialogVisible"
      modal
      :header="driverForm.id ? t('master.editDriver') : t('master.newDriver')"
      :style="{ width: '32rem' }"
    >
      <div class="form-grid">
        <div class="field-block">
          <label for="driver-fleet">{{ t('master.fleetId') }} *</label>
          <InputNumber
            id="driver-fleet"
            v-model="driverForm.fleetId"
            :min="1"
            :useGrouping="false"
            fluid
          />
        </div>
        <div class="field-block">
          <label for="driver-first-name">{{ t('auth.firstName') }} *</label>
          <InputText
            id="driver-first-name"
            v-model.trim="driverForm.firstName"
            fluid
          />
        </div>
        <div class="field-block">
          <label for="driver-last-name">{{ t('auth.lastName') }} *</label>
          <InputText
            id="driver-last-name"
            v-model.trim="driverForm.lastName"
            fluid
          />
        </div>
        <div class="field-block">
          <label for="driver-email">{{ t('auth.email') }} *</label>
          <InputText
            id="driver-email"
            v-model.trim="driverForm.email"
            type="email"
            fluid
          />
        </div>
        <div class="field-block active-field">
          <label for="driver-active">{{ t('master.active') }}</label>
          <ToggleSwitch
            id="driver-active"
            v-model="driverForm.active"
          />
        </div>
      </div>

      <Message
        v-if="formError"
        severity="warn"
        :closable="false"
        >{{ formError }}</Message
      >

      <template #footer>
        <Button
          :label="t('master.cancel')"
          severity="secondary"
          text
          @click="driverDialogVisible = false"
        />
        <Button
          :label="t('master.save')"
          :loading="store.loading"
          @click="saveDriver"
        />
      </template>
    </Dialog>

    <Dialog
      v-model:visible="catalogDialogVisible"
      modal
      :header="catalogForm.id ? t('master.editRecord') : t('master.newRecord')"
      :style="{ width: '32rem' }"
    >
      <div class="form-grid">
        <div class="field-block">
          <label for="catalog-name">{{ t('master.name') }} *</label>
          <InputText
            id="catalog-name"
            v-model.trim="catalogForm.name"
            fluid
          />
        </div>
        <div class="field-block">
          <label for="catalog-detail">{{ t('master.detail') }}</label>
          <Textarea
            id="catalog-detail"
            v-model.trim="catalogForm.detail"
            rows="4"
            autoResize
            fluid
          />
        </div>
      </div>

      <Message
        v-if="formError"
        severity="warn"
        :closable="false"
        >{{ formError }}</Message
      >

      <template #footer>
        <Button
          :label="t('master.cancel')"
          severity="secondary"
          text
          @click="catalogDialogVisible = false"
        />
        <Button
          :label="t('master.save')"
          :loading="store.loading"
          @click="saveCatalog"
        />
      </template>
    </Dialog>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import TabPanel from 'primevue/tabpanel'
import TabPanels from 'primevue/tabpanels'
import Tabs from 'primevue/tabs'
import Textarea from 'primevue/textarea'
import ToggleSwitch from 'primevue/toggleswitch'
import DriverTable from '../components/DriverTable.vue'
import MasterDataTable from '../components/MasterDataTable.vue'
import { useAdministrationStore } from '@/administration/application/administration.store.js'

const { t } = useI18n({ useScope: 'global' })
const store = useAdministrationStore()
const activeTab = ref('drivers')
const driverDialogVisible = ref(false)
const catalogDialogVisible = ref(false)
const catalogType = ref('workshops')
const formError = ref('')

const driverForm = reactive(emptyDriver())
const catalogForm = reactive(emptyCatalog())

const currentCreateLabel = computed(() => {
  const labels = {
    drivers: t('master.addDriver'),
    workshops: t('master.addWorkshop'),
    vehicleTypes: t('master.addVehicleType'),
    incidentTypes: t('master.addIncidentType')
  }
  return labels[activeTab.value]
})

const errorMessage = computed(
  () => store.error?.response?.data?.detail || store.error?.message || t('master.loadError')
)

onMounted(async () => {
  try {
    await store.fetchAll()
  } catch {
    // The store exposes the error and the view renders it.
  }
})

function emptyDriver() {
  return {
    id: null,
    fleetId: 1,
    firstName: '',
    lastName: '',
    email: '',
    active: true,
    createdAt: null,
    updatedAt: null
  }
}

function emptyCatalog() {
  return { id: null, name: '', detail: '', createdAt: null, updatedAt: null }
}

function resetReactive(target, source) {
  Object.keys(target).forEach((key) => delete target[key])
  Object.assign(target, source)
}

function openCreate() {
  formError.value = ''
  if (activeTab.value === 'drivers') {
    resetReactive(driverForm, emptyDriver())
    driverDialogVisible.value = true
    return
  }
  catalogType.value = activeTab.value
  resetReactive(catalogForm, emptyCatalog())
  catalogDialogVisible.value = true
}

function openEditDriver(driver) {
  formError.value = ''
  resetReactive(driverForm, { ...driver })
  driverDialogVisible.value = true
}

function openEditCatalog(type, record) {
  formError.value = ''
  catalogType.value = type
  resetReactive(catalogForm, { ...record })
  catalogDialogVisible.value = true
}

async function saveDriver() {
  formError.value = ''
  if (!driverForm.fleetId || !driverForm.firstName || !driverForm.lastName || !driverForm.email) {
    formError.value = t('master.requiredFields')
    return
  }
  try {
    await store.saveDriver({ ...driverForm })
    driverDialogVisible.value = false
  } catch {
    formError.value = errorMessage.value
  }
}

async function toggleDriverActive(driver) {
  try {
    await store.setDriverActive(driver.id, !driver.active)
  } catch {
    // The global error message is rendered above the tabs.
  }
}

async function saveCatalog() {
  formError.value = ''
  if (!catalogForm.name) {
    formError.value = t('master.requiredFields')
    return
  }

  try {
    const payload = { ...catalogForm }
    if (catalogType.value === 'workshops') await store.saveWorkshop(payload)
    if (catalogType.value === 'vehicleTypes') await store.saveVehicleType(payload)
    if (catalogType.value === 'incidentTypes') await store.saveIncidentType(payload)
    catalogDialogVisible.value = false
  } catch {
    formError.value = errorMessage.value
  }
}
</script>

<style scoped>
.administration-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.form-grid {
  display: grid;
  gap: 1rem;
}

.field-block {
  display: grid;
  gap: 0.4rem;
}

.field-block label {
  font-weight: 600;
}

.active-field {
  grid-template-columns: 1fr auto;
  align-items: center;
}
</style>
