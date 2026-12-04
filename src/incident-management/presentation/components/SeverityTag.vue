<script setup>
import { useI18n } from 'vue-i18n'
import Tag from 'primevue/tag'
import { SEVERITY_TAGS } from '../../domain/model/incident-options.js'

defineProps({ severity: String })
const { t } = useI18n({ useScope: 'global' })
</script>

<template>
  <Tag
      v-if="severity"
      :value="t(`incident.severities.${severity}`)"
      :severity="SEVERITY_TAGS[severity]"
  />
  <span v-else>—</span>
</template>
