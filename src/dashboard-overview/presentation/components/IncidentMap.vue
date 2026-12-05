<template>
  <p
    v-if="!locatedIncidents.length"
    class="m-0"
  >
    {{ t('dashboard.incidentMap.noCoordinates') }}
  </p>
  <template v-else>
    <div
      ref="mapElement"
      class="incident-map"
      role="region"
      :aria-label="t('dashboard.incidentMap.title')"
    ></div>
    <ul
      class="incident-map-legend"
      :aria-label="t('incident.severity')"
    >
      <li
        v-for="severity in legendSeverities"
        :key="severity"
      >
        <span
          :class="`incident-dot incident-dot--${severity}`"
          aria-hidden="true"
        ></span>
        {{ t(`incident.severities.${severity}`) }}
      </li>
    </ul>
  </template>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { INCIDENT_SEVERITIES } from '@/incident-management/domain/model/incident-options.js'

const props = defineProps({ incidents: { type: Array, required: true } })
const { t, locale } = useI18n({ useScope: 'global' })
const router = useRouter()
const mapElement = ref(null)
const legendSeverities = [...INCIDENT_SEVERITIES].reverse()
const statusLabels = {
  reported: 'incident.reported',
  under_review: 'incident.underReview',
  resolved: 'incident.resolved'
}
const locatedIncidents = computed(() =>
  props.incidents.filter(
    ({ latitude, longitude }) =>
      Number.isFinite(latitude) &&
      Math.abs(latitude) <= 90 &&
      Number.isFinite(longitude) &&
      Math.abs(longitude) <= 180
  )
)
let map
let markers

function removeMap() {
  map?.remove()
  map = null
  markers = null
}

function incidentPopup(incident, severity) {
  const content = document.createElement('div')
  const title = document.createElement('strong')
  title.textContent = incident.title
  content.append(title)

  const details = document.createElement('div')
  const severityKey = severity ? `incident.severities.${severity}` : 'incident.unclassified'
  details.textContent = `${t(severityKey)} · ${t(statusLabels[incident.status] ?? 'incident.unclassified')}`
  content.append(details)

  if (incident.address) {
    const address = document.createElement('div')
    address.textContent = incident.address
    content.append(address)
  }

  const link = document.createElement('a')
  link.href = router.resolve({ name: 'incident-detail', params: { id: incident.id } }).href
  link.textContent = t('incident.detail')
  content.append(link)
  return content
}

watch(
  [mapElement, locatedIncidents, locale],
  ([element, incidents]) => {
    if (!element) {
      removeMap()
      return
    }

    if (!map) {
      map = L.map(element, { scrollWheelZoom: false })
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map)
      markers = L.featureGroup().addTo(map)
    }

    markers.clearLayers()
    for (const incident of incidents) {
      const severity = INCIDENT_SEVERITIES.includes(incident.severity) ? incident.severity : ''
      const icon = L.divIcon({
        className: `incident-dot incident-dot--${severity || 'unclassified'}`,
        iconSize: [18, 18]
      })
      L.marker([incident.latitude, incident.longitude], { icon, title: incident.title })
        .bindPopup(() => incidentPopup(incident, severity))
        .addTo(markers)
    }

    map.fitBounds(markers.getBounds(), { padding: [30, 30], maxZoom: 15 })
  },
  { flush: 'post' }
)

onBeforeUnmount(removeMap)
</script>

<style scoped>
.incident-map {
  height: clamp(18rem, 48vh, 30rem);
  overflow: hidden;
  border-radius: 0.75rem;
  isolation: isolate;
}

.incident-map-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}

.incident-map-legend li {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.incident-dot,
.incident-map :deep(.incident-dot) {
  width: 0.75rem;
  height: 0.75rem;
  border: 2px solid white;
  border-radius: 50%;
  background: var(--incident-dot-color, #64748b);
  box-shadow: 0 0 0 1px var(--incident-dot-color, #64748b);
}

.incident-dot--high,
.incident-map :deep(.incident-dot--high) {
  --incident-dot-color: #b91c1c;
}

.incident-dot--medium,
.incident-map :deep(.incident-dot--medium) {
  --incident-dot-color: #b45309;
}

.incident-dot--low,
.incident-map :deep(.incident-dot--low) {
  --incident-dot-color: #15803d;
}
</style>
