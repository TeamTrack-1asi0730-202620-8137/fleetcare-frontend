<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('maintenance.detail') }} #{{ route.params.id }}</h1>
        <p v-if="record">{{ record.maintenanceType }} · {{ vehicleLabel }}</p>
      </div>
      <div class="header-actions">
        <Button
          icon="pi pi-arrow-left"
          severity="secondary"
          :label="t('maintenance.history')"
          @click="goBack"
        /><template v-if="record"
          ><Button
            icon="pi pi-pencil"
            :label="t('maintenance.editRecord')"
            @click="openEdit" /><Button
            icon="pi pi-trash"
            severity="danger"
            outlined
            :label="t('maintenance.delete')"
            @click="confirmDelete = true"
        /></template>
      </div>
    </div>
    <Message
      v-if="notFound"
      severity="error"
      >{{ t('maintenance.notFound') }}</Message
    >
    <template v-else-if="record"
      ><Card
        ><template #content
          ><div class="detail-grid">
            <div>
              <span>{{ t('common.vehicle') }}</span
              ><strong>{{ vehicleLabel }}</strong>
            </div>
            <div>
              <span>{{ t('maintenance.type') }}</span
              ><strong>{{ record.maintenanceType }}</strong>
            </div>
            <div>
              <span>{{ t('maintenance.performedDate') }}</span
              ><strong>{{ record.performedDate }}</strong>
            </div>
            <div>
              <span>{{ t('maintenance.mileage') }}</span
              ><strong>{{ Number(record.mileage || 0).toLocaleString() }} km</strong>
            </div>
            <div>
              <span>{{ t('maintenance.plan') }}</span
              ><strong>{{
                plan ? `#${plan.id} · ${plan.maintenanceType}` : t('maintenance.unplanned')
              }}</strong>
            </div>
            <div>
              <span>{{ t('maintenance.relatedIncident') }}</span
              ><strong>
                <RouterLink
                  v-if="plan?.relatedIncidentId"
                  :to="`/incidents/${plan.relatedIncidentId}`"
                  >#{{ plan.relatedIncidentId }}</RouterLink
                ><template v-else>—</template></strong
              >
            </div>
            <div class="full">
              <span>{{ t('maintenance.workDescription') }}</span
              ><strong class="multiline">{{ record.workDescription }}</strong>
            </div>
            <div class="full">
              <span>{{ t('maintenance.notes') }}</span
              ><strong class="multiline">{{ record.notes || '—' }}</strong>
            </div>
          </div></template
        ></Card
      ><Card class="mt-3"
        ><template #title>{{ t('maintenance.parts') }}</template
        ><template #content
          ><DataTable :value="record.parts"
            ><template #empty>{{ t('maintenance.noParts') }}</template
            ><Column
              field="name"
              :header="t('maintenance.partName')" /><Column
              field="quantity"
              :header="t('maintenance.quantity')" /><Column :header="t('maintenance.unitCost')"
              ><template #body="{ data }">{{ money(data.unitCost) }}</template></Column
            ><Column :header="t('maintenance.subtotal')"
              ><template #body="{ data }">{{ money(data.subtotal) }}</template></Column
            ><Column class="part-actions"
              ><template #body="{ data }"
                ><Button
                  v-tooltip.top="t('maintenance.removePart')"
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  rounded
                  :loading="busyPartId === data.id"
                  :aria-label="t('maintenance.removePart')"
                  @click="removePart(data)" /></template></Column
          ></DataTable>
          <form
            class="add-part"
            novalidate
            @submit.prevent="addPart"
          >
            <InputText
              v-model="newPart.name"
              :placeholder="t('maintenance.partName')"
              :aria-label="t('maintenance.partName')"
            /><InputNumber
              v-model="newPart.quantity"
              :min="1"
              :placeholder="t('maintenance.quantity')"
              :aria-label="t('maintenance.quantity')"
            /><InputNumber
              v-model="newPart.unitCost"
              mode="currency"
              currency="PEN"
              locale="es-PE"
              :min="0"
              :placeholder="t('maintenance.unitCost')"
              :aria-label="t('maintenance.unitCost')"
            /><Button
              type="submit"
              icon="pi pi-plus"
              :label="t('maintenance.addPart')"
              :loading="addingPart"
            />
          </form>
          <MaintenanceErrors :errors="partErrors" />
          <div class="cost-summary">
            <div>
              <span>{{ t('maintenance.partsCost') }}</span
              ><strong>{{ money(record.partsCost) }}</strong>
            </div>
            <div>
              <span>{{ t('maintenance.otherCosts') }}</span
              ><strong>{{ money(record.totalCost - record.partsCost) }}</strong>
            </div>
            <div class="total">
              <span>{{ t('maintenance.totalCost') }}</span
              ><strong>{{ money(record.totalCost) }}</strong>
            </div>
          </div></template
        ></Card
      ></template
    >
    <Dialog
      v-model:visible="editDialog"
      modal
      :header="t('maintenance.editRecord')"
      :style="{ width: 'min(640px,96vw)' }"
      ><form
        class="form-grid"
        novalidate
        @submit.prevent="saveEdit"
      >
        <MaintenanceErrors :errors="editErrors" />
        <div class="full">
          <label>{{ t('maintenance.workDescription') }} *</label
          ><Textarea
            v-model="edit.workDescription"
            rows="4"
            :placeholder="t('maintenance.workPlaceholder')"
          />
        </div>
        <div>
          <label>{{ t('maintenance.totalCost') }} *</label
          ><InputNumber
            v-model="edit.totalCost"
            mode="currency"
            currency="PEN"
            locale="es-PE"
            :min="0"
          />
          <small class="field-hint"
            >{{ t('maintenance.partsCost') }}: {{ money(record?.partsCost) }}</small
          >
        </div>
        <div class="full">
          <label>{{ t('maintenance.notes') }}</label
          ><Textarea
            v-model="edit.notes"
            rows="2"
          />
        </div>
        <div class="form-actions confirm-actions">
          <Button
            type="button"
            severity="secondary"
            :label="t('common.cancel')"
            @click="editDialog = false"
          /><Button
            type="submit"
            :label="t('common.save')"
            icon="pi pi-save"
            :loading="saving"
          />
        </div></form
    ></Dialog>
    <Dialog
      v-model:visible="confirmDelete"
      modal
      :header="t('maintenance.deleteRecord')"
      :style="{ width: 'min(460px,96vw)' }"
      ><p>{{ t('maintenance.deleteRecordConfirm') }}</p>
      <MaintenanceErrors :errors="deleteErrors" />
      <div class="form-actions confirm-actions">
        <Button
          severity="secondary"
          :label="t('common.no')"
          @click="confirmDelete = false"
        /><Button
          severity="danger"
          icon="pi pi-trash"
          :label="t('maintenance.delete')"
          :loading="saving"
          @click="deleteRecord"
        /></div
    ></Dialog>
  </section>
</template>
<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Message from 'primevue/message'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import vTooltip from 'primevue/tooltip'
import MaintenanceErrors from '../components/MaintenanceErrors.vue'
import { useMaintenanceManagementStore } from '../../application/maintenance-management.store.js'
import { maintenanceErrorCode } from '../../application/maintenance-error.js'
import { MaintenanceRecord } from '../../domain/model/maintenance-record.entity.js'
import { MaintenancePart } from '../../domain/model/maintenance-part.entity.js'
import { useFleetManagementStore } from '@/fleet-management/application/fleet-management.store.js'
import { useUserAccessStore } from '@/user-access/application/user-access.store.js'
const { t } = useI18n({ useScope: 'global' }),
  route = useRoute(),
  router = useRouter(),
  store = useMaintenanceManagementStore(),
  fleet = useFleetManagementStore(),
  auth = useUserAccessStore(),
  record = ref(null),
  plan = ref(null),
  notFound = ref(false),
  editDialog = ref(false),
  confirmDelete = ref(false),
  saving = ref(false),
  addingPart = ref(false),
  busyPartId = ref(null),
  edit = reactive({ workDescription: '', totalCost: null, notes: '' }),
  editErrors = ref([]),
  partErrors = ref([]),
  deleteErrors = ref([]),
  newPart = reactive({ name: '', quantity: 1, unitCost: null })
onMounted(async () => {
  if (!fleet.vehicles.length) await fleet.fetchVehicles(auth.user?.fleetId)
  const r = await store.getRecord(route.params.id)
  const inFleet = r && fleet.vehicles.some((v) => String(v.id) === String(r.vehicleId))
  if (!inFleet) {
    notFound.value = true
    return
  }
  record.value = r
  plan.value = await store.getPlan(r.maintenancePlanId)
})
const vehicleLabel = computed(() => {
  const v = fleet.vehicles.find((x) => String(x.id) === String(record.value?.vehicleId))
  return v ? `${v.plateNumber} · ${v.brand} ${v.model}` : record.value?.vehicleId
})
const money = (v) => `S/ ${Number(v || 0).toFixed(2)}`
const vehicleIds = () => fleet.vehicles.map((v) => v.id)
function goBack() {
  router.push({ path: '/maintenance', query: { tab: 'history' } })
}
function openEdit() {
  Object.assign(edit, {
    workDescription: record.value.workDescription,
    totalCost: Number(record.value.totalCost),
    notes: record.value.notes || ''
  })
  editErrors.value = []
  editDialog.value = true
}
async function saveEdit() {
  const changed = {
    ...record.value,
    workDescription: edit.workDescription?.trim(),
    totalCost: edit.totalCost,
    notes: edit.notes?.trim() || null
  }
  // Only the edited fields are checked: the original date and mileage were valid when registered.
  editErrors.value = MaintenanceRecord.validate(changed, record.value.parts, {
    vehicleIds: vehicleIds()
  }).filter((e) => ['requiredFields', 'invalidCost', 'costBelowParts'].includes(e))
  if (editErrors.value.length) return
  saving.value = true
  try {
    record.value = await store.updateRecord(changed)
    editDialog.value = false
  } catch (e) {
    editErrors.value = [maintenanceErrorCode(e)]
  } finally {
    saving.value = false
  }
}
async function addPart() {
  const part = { ...newPart, name: newPart.name?.trim() }
  partErrors.value = []
  if (!MaintenancePart.isValid(part)) partErrors.value = ['invalidPart']
  else if (
    record.value.partsCost + part.quantity * Number(part.unitCost) >
    Number(record.value.totalCost)
  )
    partErrors.value = ['costBelowParts']
  if (partErrors.value.length) return
  addingPart.value = true
  try {
    record.value = await store.addPart(record.value, part)
    Object.assign(newPart, { name: '', quantity: 1, unitCost: null })
  } catch (e) {
    partErrors.value = [maintenanceErrorCode(e)]
  } finally {
    addingPart.value = false
  }
}
async function removePart(part) {
  partErrors.value = []
  busyPartId.value = part.id
  try {
    record.value = await store.removePart(record.value, part.id)
  } catch (e) {
    partErrors.value = [maintenanceErrorCode(e)]
  } finally {
    busyPartId.value = null
  }
}
async function deleteRecord() {
  deleteErrors.value = []
  saving.value = true
  try {
    await store.deleteRecord(record.value)
    confirmDelete.value = false
    goBack()
  } catch (e) {
    deleteErrors.value = [maintenanceErrorCode(e)]
  } finally {
    saving.value = false
  }
}
</script>
<style scoped>
.confirm-actions {
  display: flex;
  gap: 0.5rem;
}
.multiline {
  white-space: pre-line;
}
.field-hint {
  color: #64748b;
}
.add-part {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 100px minmax(0, 1fr) auto;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.75rem;
}
.add-part :deep(.p-inputnumber-input) {
  width: 100%;
}
.part-actions {
  width: 4rem;
}
.cost-summary {
  margin-top: 1rem;
  margin-left: auto;
  max-width: 320px;
  display: grid;
  gap: 0.4rem;
}
.cost-summary > div {
  display: flex;
  justify-content: space-between;
  color: #475569;
}
.cost-summary .total {
  border-top: 1px solid #e2e8f0;
  padding-top: 0.5rem;
  color: #0f172a;
  font-size: 1.05rem;
}
@media (max-width: 640px) {
  .add-part {
    grid-template-columns: 1fr 1fr;
  }
  .add-part > :first-child {
    grid-column: 1 / -1;
  }
}
</style>
