<script setup>
import { computed, onMounted, ref } from 'vue'
import { extractArray, roh, setupStrapiClient } from '@/utils/terminplan'
import {
  PROJEKT_STATUS,
  bildAlt,
  bildUrl,
  normalisiereStatus,
  projektPfad,
  sortiereProjekte,
  statusKlasse,
  zeitraum,
} from '@/utils/projekte'

const client = setupStrapiClient()

const projekte = ref([])
const loading = ref(true)
const errorMsg = ref('')
const filter = ref('Alle')

const sortiert = computed(() => sortiereProjekte(projekte.value))

const filterOptionen = computed(() => [
  { key: 'Alle', label: 'Alle', anzahl: projekte.value.length },
  ...PROJEKT_STATUS.map((s) => ({
    ...s,
    anzahl: projekte.value.filter((p) => normalisiereStatus(p.Projektstatus) === s.key).length,
  })),
])

const sichtbar = computed(() =>
  filter.value === 'Alle'
    ? sortiert.value
    : sortiert.value.filter((p) => normalisiereStatus(p.Projektstatus) === filter.value),
)

async function load() {
  loading.value = true
  errorMsg.value = ''

  if (!client) {
    errorMsg.value = 'Strapi ist nicht konfiguriert (VITE_STRAPI_URL).'
    loading.value = false
    return
  }

  try {
    const res = await client.collection('projekts').find({
      fields: ['Titel', 'Slug', 'Projektstatus', 'Startdatum', 'Abschlussdatum', 'Kurzbeschreibung'],
      populate: { Bild: true },
      pagination: { pageSize: 100 },
    })
    projekte.value = extractArray(res).map(roh).filter(Boolean)
  } catch (e) {
    console.error('Fehler beim Laden der Projekte:', e)
    errorMsg.value = 'Die Projekte konnten nicht geladen werden.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="legal-wrapper">
    <div class="legal-title">
      <h1>Unsere Projekte</h1>
      <p>
        Hier finden Sie die geplanten, laufenden und abgeschlossenen Projekte des Fördervereins
        der Freiwilligen Feuerwehr Belgershain.
      </p>
    </div>

    <div v-if="loading" class="legal-card">
      <p>Projekte werden geladen...</p>
    </div>

    <div v-else-if="errorMsg" class="legal-card">
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="!projekte.length" class="legal-card">
      <p>Zurzeit sind keine Projekte hinterlegt.</p>
    </div>

    <template v-else>
      <div class="filter-leiste" role="group" aria-label="Projekte nach Status filtern">
        <button
          v-for="option in filterOptionen"
          :key="option.key"
          type="button"
          class="filter-chip"
          :class="{ aktiv: filter === option.key }"
          :aria-pressed="filter === option.key"
          :disabled="option.key !== 'Alle' && !option.anzahl"
          @click="filter = option.key"
        >
          {{ option.label }} <span class="anzahl">{{ option.anzahl }}</span>
        </button>
      </div>

      <div class="project-grid">
        <router-link
          v-for="projekt in sichtbar"
          :key="projekt.documentId || projekt.id"
          :to="projektPfad(projekt)"
          class="project-card"
          :class="{ 'is-done': normalisiereStatus(projekt.Projektstatus) === 'Abgeschlossen' }"
        >
          <div class="project-image-wrap">
            <img
              v-if="bildUrl(projekt.Bild, 'medium')"
              :src="bildUrl(projekt.Bild, 'medium')"
              :alt="bildAlt(projekt.Bild, projekt.Titel || 'Projektbild')"
              class="project-image"
              loading="lazy"
            />
            <div v-else class="project-image placeholder" aria-hidden="true">
              <el-icon :size="42"><Picture /></el-icon>
            </div>
            <span class="status-badge" :class="statusKlasse(projekt.Projektstatus)">
              {{ normalisiereStatus(projekt.Projektstatus) }}
            </span>
          </div>

          <div class="project-card-body">
            <span v-if="zeitraum(projekt)" class="projekt-zeitraum">
              <el-icon><Calendar /></el-icon>{{ zeitraum(projekt) }}
            </span>
            <h2>{{ projekt.Titel }}</h2>
            <p>{{ projekt.Kurzbeschreibung }}</p>
            <span class="mehr">Mehr erfahren →</span>
          </div>
        </router-link>
      </div>
    </template>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';
@import '@/assets/projekte.css';

.filter-leiste {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1.75rem;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 999px;
  padding: 0.45rem 1rem;
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.filter-chip:hover:not(:disabled) {
  border-color: var(--brand);
}

.filter-chip.aktiv {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}

.filter-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.filter-chip:focus-visible {
  outline: 3px solid rgba(176, 0, 0, 0.35);
  outline-offset: 2px;
}

.anzahl {
  min-width: 1.4rem;
  padding: 0 0.35rem;
  border-radius: 999px;
  background: rgba(17, 24, 39, 0.08);
  font-size: 0.78rem;
  text-align: center;
}

.filter-chip.aktiv .anzahl {
  background: rgba(255, 255, 255, 0.25);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.project-card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid rgba(17, 24, 39, 0.06);
  border-radius: 16px;
  overflow: hidden;
  color: inherit;
  text-decoration: none;
  box-shadow: var(--shadow);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.project-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.12);
}

.project-card:focus-visible {
  outline: 3px solid rgba(176, 0, 0, 0.35);
  outline-offset: 3px;
}

.project-image-wrap {
  position: relative;
}

.project-image-wrap .status-badge {
  position: absolute;
  top: 0.8rem;
  left: 0.8rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.project-image {
  width: 100%;
  height: 210px;
  object-fit: cover;
  display: block;
  background: #edf2f7;
}

.project-image.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.project-card.is-done .project-image {
  filter: grayscale(0.35);
}

.project-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1rem 1.2rem 1.25rem;
}

.project-card h2 {
  margin: 0.45rem 0 0.55rem;
  font-size: 1.25rem;
  line-height: 1.3;
  color: var(--text);
}

.project-card p {
  margin: 0 0 1rem;
  color: var(--text-muted);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mehr {
  margin-top: auto;
  color: var(--brand);
  font-weight: 700;
  font-size: 0.95rem;
}
</style>
