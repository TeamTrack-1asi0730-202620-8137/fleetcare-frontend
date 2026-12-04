<template>
  <form
    class="form-grid"
    @submit.prevent="submit"
  >
    <div
      v-if="errorMessage"
      class="full"
    >
      <Message severity="error">{{ errorMessage }}</Message>
    </div>

    <div>
      <label>{{ t('common.vehicle') }}</label>
      <Select
        v-model="form.vehicleId"
        :options="vehicles"
        option-label="display"
        option-value="id"
        required
      />
    </div>

    <div>
      <label>{{ t('operations.mileage') }}</label>
      <InputNumber
        v-model="form.mileage"
        :min="1"
        :use-grouping="false"
        required
      />
    </div>

    <div>
      <label>{{ t('operations.liters') }}</label>
      <InputNumber
        v-model="form.liters"
        :min="0.1"
        :min-fraction-digits="1"
        :max-fraction-digits="2"
        required
      />
    </div>

    <div>
      <label>{{ t('operations.totalCost') }}</label>
      <InputNumber
        v-model="form.totalCost"
        mode="currency"
        currency="PEN"
        locale="es-PE"
        :min="0.1"
        required
      />
    </div>

    <div class="full">
      <label>{{ t('operations.fueledAt') }}</label>
      <DatePicker
        v-model="date"
        show-time
        hour-format="24"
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
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Select from 'primevue/select'
import InputNumber from 'primevue/inputnumber'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import Message from 'primevue/message'

defineProps({
  vehicles: { type: Array, default: () => [] },
  errorMessage: { type: String, default: '' }
})

const emit = defineEmits(['save', 'cancel'])
const { t } = useI18n({ useScope: 'global' })
const date = ref(new Date())
const form = reactive({
  vehicleId: null,
  mileage: null,
  liters: null,
  totalCost: null
})

function submit() {
  emit('save', {
    vehicleId: form.vehicleId,
    mileage: form.mileage,
    liters: form.liters,
    totalCost: form.totalCost,
    fueledAt: date.value.toISOString()
  })
}
</script>
