<template>
  <DataTable
    :value="rows"
    dataKey="id"
    :loading="loading"
    responsiveLayout="scroll"
  >
    <Column
      field="firstName"
      :header="t('auth.firstName')"
    />
    <Column
      field="lastName"
      :header="t('auth.lastName')"
    />
    <Column
      field="email"
      :header="t('auth.email')"
    />
    <Column
      field="fleetId"
      :header="t('master.fleetId')"
      style="width: 8rem"
    />
    <Column
      :header="t('master.status')"
      style="width: 9rem"
    >
      <template #body="{ data }">
        <Tag
          :value="data.active ? t('master.active') : t('master.inactive')"
          :severity="data.active ? 'success' : 'secondary'"
        />
      </template>
    </Column>
    <Column
      :header="t('master.actions')"
      style="width: 10rem"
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
        <Button
          :icon="data.active ? 'pi pi-ban' : 'pi pi-check'"
          :severity="data.active ? 'danger' : 'success'"
          text
          rounded
          :aria-label="data.active ? t('master.deactivate') : t('master.activate')"
          @click="$emit('toggle-active', data)"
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
import Tag from 'primevue/tag'

defineProps({
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

defineEmits(['edit', 'toggle-active'])

const { t } = useI18n({ useScope: 'global' })
</script>
