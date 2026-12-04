<template>
  <form
      class="form-grid"
      novalidate
      @submit.prevent="submit"
  >
    <Message
        v-if="message"
        class="full"
        severity="error"
    >{{ t(message) }}</Message
    >
    <div>
      <label>{{ t('common.vehicle') }}</label
      ><Select
        v-model="form.vehicleId"
        :options="vehicles"
        option-label="display"
        option-value="id"
        filter
    />
    </div>
    <div>
      <label>{{ t('incident.type') }}</label
      ><Select
        v-model="form.incidentTypeId"
        :options="incidentTypes"
        option-label="name"
        option-value="id"
    />
    </div>
    <div>
      <label>{{ t('incident.severity') }}</label
      ><Select
        v-model="form.severity"
        :options="severityOptions"
        option-label="label"
        option-value="value"
    />
    </div>
    <div>
      <label>{{ t('incident.titleField') }}</label
      ><InputText
        v-model="form.title"
        maxlength="200"
    />
    </div>
    <div class="full">
      <label>{{ t('incident.description') }}</label
      ><Textarea
        v-model="form.description"
        rows="4"
        maxlength="2000"
    />
    </div>
    <div class="full">
      <label>{{ t('incident.address') }}</label
      ><InputText
        v-model="form.address"
        maxlength="500"
    />
    </div>
    <div>
      <label>{{ t('incident.latitude') }}</label
      ><InputNumber
        v-model="form.latitude"
        :min="-90"
        :max="90"
        :max-fraction-digits="6"
    />
    </div>
    <div>
      <label>{{ t('incident.longitude') }}</label
      ><InputNumber
        v-model="form.longitude"
        :min="-180"
        :max="180"
        :max-fraction-digits="6"
    />
    </div>
    <div class="full">
      <Button
          type="button"
          severity="secondary"
          icon="pi pi-map-marker"
          :label="t('incident.useLocation')"
          :loading="locating"
          @click="locate"
      />
    </div>
    <div
        v-if="!form.id"
        class="full"
    >
      <label>{{ t('incident.photo') }}</label>
      <input
          ref="fileInput"
          type="file"
          accept="image/*"
          @change="pickPhoto"
      />
      <div v-if="photo">
        <img
            :src="photo"
            :alt="t('incident.photo')"
            style="max-width: 220px; display: block; margin: 0.5rem 0"
        />
        <Button
            type="button"
            text
            severity="danger"
            :label="t('incident.removePhoto')"
            @click="removePhoto"
        />
      </div>
    </div>
    <div class="form-actions">
      <Button
          type="button"
          severity="secondary"
          :label="t('common.cancel')"
          @click="$emit('cancel')"
      /><Button
        type="submit"
        :label="t('common.save')"
        icon="pi pi-save"
        :loading="saving"
    />
    </div>
  </form>
</template>
<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { INCIDENT_SEVERITIES } from '../../domain/model/incident-options.js'
import { toEvidenceImage } from '../../infrastructure/evidence-image.js'

const props = defineProps({
  incident: Object,
  vehicles: Array,
  incidentTypes: Array,
  saving: Boolean,
  errorKey: String
})
const emit = defineEmits(['save', 'cancel'])
const { t } = useI18n({ useScope: 'global' })

const blank = {
  id: null,
  vehicleId: null,
  incidentTypeId: null,
  severity: null,
  title: '',
  description: '',
  latitude: null,
  longitude: null,
  address: '',
  sourceInspectionId: null
}
const form = reactive({ ...blank })
const photo = ref(null)
const fileInput = ref(null)
const locating = ref(false)
const localError = ref('')

const message = computed(() => localError.value || props.errorKey)
const severityOptions = computed(() =>
    INCIDENT_SEVERITIES.map((value) => ({ value, label: t(`incident.severities.${value}`) }))
)

watch(
    () => props.incident,
    (value) => {
      Object.assign(form, blank, value || {})
      removePhoto()
      localError.value = ''
    },
    { immediate: true }
)

function locate() {
  localError.value = ''
  if (!navigator.geolocation) {
    localError.value = 'incident.locationUnavailable'
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        form.latitude = Number(coords.latitude.toFixed(6))
        form.longitude = Number(coords.longitude.toFixed(6))
        locating.value = false
      },
      () => {
        localError.value = 'incident.locationUnavailable'
        locating.value = false
      },
      { enableHighAccuracy: true, timeout: 10000 }
  )
}

async function pickPhoto(event) {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    photo.value = await toEvidenceImage(file)
    localError.value = ''
  } catch {
    removePhoto()
    localError.value = 'incident.errors.invalidEvidence'
  }
}

function removePhoto() {
  photo.value = null
  if (fileInput.value) fileInput.value.value = ''
}

function validate() {
  if (!form.vehicleId) return 'incident.errors.vehicleRequired'
  if (!form.incidentTypeId || !form.severity || !form.title?.trim() || !form.description?.trim())
    return 'incident.errors.requiredFields'
  if ((form.latitude === null) !== (form.longitude === null))
    return 'incident.errors.invalidLocation'
  return ''
}

function submit() {
  localError.value = validate()
  if (!localError.value) emit('save', { ...form }, photo.value)
}
</script>
