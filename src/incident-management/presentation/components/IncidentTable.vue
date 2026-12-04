<template>
  <DataTable
    :value="rows"
    :loading="loading"
    paginator
    :rows="8"
    >
    <template #empty>{{ emptyMessage }}</template>
    <Column
      field="id"
      header="#" 
    />
    <Column
      field="vehicleLabel"
      :header="t('common.vehicle')" 
    />
    <Column
        field="typeLabel"
        :header="t('incident.type')" 
    />
    <Column 
        field="title"
        :header="t('incident.titleField')"
    />
    <Column :header="t('incident.severity')">
      <template #body="{ data }"><SeverityTag :severity="data.severity" /></template>
    </Column>
    <Column :header="t('common.status')">
      <template #body="{ data }"><StatusTag :status="data.status" /></template>
    </Column>
    <Column :header="t('incident.reportedAt')">
      <template #body="{ data }">{{ new Date(data.reportedAt).toLocaleString() }}</template>
    </Column>
    <Column
        v-if="showResolution"
        :header="t('incident.resolution')"
    >
      <template #body="{ data }">{{ data.resolution || '—' }}</template>
    </Column>
    <Column :header="t('common.status')">
      <template #body="{ data }"><StatusTag :status="data.status" 
    />
    </template>
    </Column>
    <Column :header="t('common.actions')"
      ><template #body="{ data }"
        ><Button
          icon="pi pi-eye"
          text
          rounded
          @click="$emit('details', data)" /><Button
          icon="pi pi-pencil"
          text
          rounded
          @click="$emit('edit', data)" /></template></Column
  ></DataTable>
</template>
<script setup>
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import StatusTag from '@/shared/presentation/components/StatusTag.vue'
import { useI18n } from 'vue-i18n'
defineProps({ rows: Array, loading: Boolean })
defineEmits(['details', 'edit'])
const { t } = useI18n({ useScope: 'global' })
</script>
