<template>
  <form
    class="form-grid"
    @submit.prevent="submit"
  >
    <div>
      <label>{{ t('auth.firstName') }}</label>
      <InputText
        v-model="form.firstName"
        required
      />
    </div>

    <div>
      <label>{{ t('auth.lastName') }}</label>
      <InputText
        v-model="form.lastName"
        required
      />
    </div>

    <div class="full">
      <label>{{ t('auth.email') }}</label>
      <InputText
        v-model="form.email"
        type="email"
        required
      />
    </div>

    <div>
      <label>{{ t('auth.role') }}</label>
      <Select
        v-model="form.role"
        :options="roleOptions"
        option-label="label"
        option-value="value"
        required
      />
    </div>

    <div>
      <label>{{ t('auth.password') }}</label>
      <Password
        v-model="form.password"
        :feedback="false"
        toggle-mask
        class="w-full"
        input-class="w-full"
        required
      />
    </div>

    <div class="form-actions">
      <Button
        type="button"
        severity="secondary"
        :label="t('common.cancel')"
        @click="$emit('cancel')"
      />
      <Button
        type="submit"
        :label="t('common.save')"
        icon="pi pi-save"
      />
    </div>
  </form>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Select from 'primevue/select'
import Button from 'primevue/button'

const emit = defineEmits(['save', 'cancel'])
const { t } = useI18n({ useScope: 'global' })

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'driver'
})

const roleOptions = computed(() => [
  { label: t('auth.driverRole'), value: 'driver' },
  { label: t('auth.fleetManagerRole'), value: 'fleet_manager' }
])

function submit() {
  emit('save', { ...form })
}
</script>
