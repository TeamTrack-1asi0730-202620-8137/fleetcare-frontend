<template>
  <DataTable
    :value="rows"
    dataKey="id"
    :loading="loading"
    responsiveLayout="scroll"
  >
    <Column
      field="name"
      :header="t('master.name')"
    />
    <Column
      field="detail"
      :header="t('master.detail')"
    >
      <template #body="{ data }">
        {{ data.detail || '-' }}
      </template>
    </Column>
    <Column
      :header="t('master.actions')"
      style="width: 7rem"
    >
      <template #body="{ data }">
        <Button
          icon="pi pi-pencil"
          severity="secondary"
          text
          rounded
          :aria-label="t('master.edit')"
          @click="$emit('edit', data)"
        />
      </template>
    </Column>
    <template #empty>{{ t('master.empty') }}</template>
  </DataTable>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'

defineProps({
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

defineEmits(['edit'])

const { t } = useI18n({ useScope: 'global' })
</script>
