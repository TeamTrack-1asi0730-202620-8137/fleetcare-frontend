<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('auth.users') }}</h1>
        <p>{{ t('app.tagline') }}</p>
      </div>
      <Button
        :label="t('auth.addUser')"
        icon="pi pi-user-plus"
        @click="dialog = true"
      />
    </div>

    <Message
      v-if="error"
      severity="error"
      :closable="false"
      class="mb-3"
    >
      {{ error }}
    </Message>

    <Card>
      <template #content>
        <DataTable
          :value="store.users"
          :loading="store.loading"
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
            field="role"
            :header="t('auth.role')"
          >
            <template #body="{ data }">
              {{ roleLabel(data.role) }}
            </template>
          </Column>
          <Column :header="t('common.status')">
            <template #body="{ data }">
              <Tag
                :value="data.isActive ? t('auth.active') : t('auth.inactive')"
                :severity="data.isActive ? 'success' : 'secondary'"
              />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog
      v-model:visible="dialog"
      modal
      :header="t('auth.addUser')"
      :style="{ width: 'min(620px,95vw)' }"
    >
      <UserForm
        @save="save"
        @cancel="dialog = false"
      />
    </Dialog>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import UserForm from '../components/UserForm.vue'
import { useUserAccessStore } from '../../application/user-access.store.js'

const { t } = useI18n({ useScope: 'global' })
const store = useUserAccessStore()
const dialog = ref(false)
const error = ref('')

onMounted(() => store.fetchUsers())

function roleLabel(role) {
  return role === 'fleet_manager' ? t('auth.fleetManagerRole') : t('auth.driverRole')
}

async function save(resource) {
  error.value = ''
  try {
    await store.addUser(resource)
    dialog.value = false
  } catch (exception) {
    error.value =
      exception.message === 'EMAIL_ALREADY_EXISTS'
        ? t('auth.emailAlreadyExists')
        : exception.message
  }
}
</script>
