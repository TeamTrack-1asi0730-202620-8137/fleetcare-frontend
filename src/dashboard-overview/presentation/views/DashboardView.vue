<template>
  <section>
    <div class="page-header">
      <div>
        <h1>{{ t('dashboard.title') }}</h1>
        <p>{{ t('dashboard.subtitle') }}</p>
      </div>
    </div>
    <div class="stats-grid">
      <SummaryCard
        :label="t('dashboard.vehicles')"
        :value="store.summary.vehicles"
        icon="pi pi-car"
      /><SummaryCard
        :label="t('dashboard.openIncidents')"
        :value="
          store.loadingIncidents || store.incidentsLoadFailed ? '—' : store.activeIncidents.length
        "
        icon="pi pi-exclamation-triangle"
      /><SummaryCard
        :label="t('dashboard.upcomingMaintenance')"
        :value="store.summary.upcomingMaintenance"
        icon="pi pi-wrench"
      /><SummaryCard
        :label="t('dashboard.todayInspections')"
        :value="store.summary.recentInspections"
        icon="pi pi-clipboard"
      />
    </div>
    <Card>
      <template #title>
        <h2 class="m-0 text-xl">{{ t('dashboard.incidentMap.title') }}</h2>
      </template>
      <template #content>
        <p
          v-if="store.loadingIncidents"
          class="m-0"
          role="status"
        >
          {{ t('common.loading') }}
        </p>
        <p
          v-else-if="store.incidentsLoadFailed"
          class="m-0"
          role="alert"
        >
          {{ t('dashboard.incidentMap.loadFailed') }}
        </p>
        <p
          v-else-if="!store.activeIncidents.length"
          class="m-0"
        >
          {{ t('incident.noActive') }}
        </p>
        <IncidentMap
          v-else
          :incidents="store.activeIncidents"
        />
      </template>
    </Card>
  </section>
</template>
<script setup>
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import Card from 'primevue/card'
import IncidentMap from '../components/IncidentMap.vue'
import SummaryCard from '../components/SummaryCard.vue'
import { useDashboardOverviewStore } from '../../application/dashboard-overview.store.js'
import { useUserAccessStore } from '@/user-access/application/user-access.store.js'
const { t } = useI18n({ useScope: 'global' }),
  store = useDashboardOverviewStore(),
  auth = useUserAccessStore()
onMounted(() => Promise.all([store.load(auth.user?.fleetId), store.loadActiveIncidents()]))
</script>
