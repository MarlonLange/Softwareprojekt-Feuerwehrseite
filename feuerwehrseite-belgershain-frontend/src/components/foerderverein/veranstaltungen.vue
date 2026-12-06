<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  datumAusIso,
  extractArray,
  findeVeranstaltung,
  formatiereUhrzeit,
  roh,
  setupStrapiClient,
} from '@/utils/terminplan'

const client = setupStrapiClient()

const page = ref(null)
const terminplaene = ref([])
const loading = ref(true)
const errorMsg = ref('')

const strapiBase = (import.meta.env.VITE_STRAPI_URL || '').trim().replace(/\/+$/, '')

const seitentitel = computed(() => roh(page.value?.Seitentitel))

/** Bild-URL (bevorzugt das mittlere Format) als absolute URL. */
function bildUrl(media) {
  const bild = roh(media?.data ?? media)
  const url = bild?.formats?.medium?.url ?? bild?.url ?? null
  if (!url) return null
  return /^https?:\/\//i.test(url) ? url : `${strapiBase}${url}`
}

function heuteOhneUhrzeit() {
  const jetzt = new Date()
  return new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate())
}

/** JSON-Feld kann je nach Datenbank als Objekt oder String ankommen. */
function parseAuswahl(wert) {
  if (typeof wert !== 'string') return wert ?? null
  try {
    return JSON.parse(wert)
  } catch {
    return null
  }
}

/**
 * Veranstaltungen der Seite: Termindaten kommen aus dem im CMS ausgewählten
 * Eintrag des Terminplans, Bild und Beschreibung von der Seite selbst.
 * Nicht (mehr) auffindbare und interne Termine werden ausgeblendet.
 */
const veranstaltungen = computed(() =>
  extractArray(page.value?.Veranstaltungen)
    .map(roh)
    .map((v, i) => {
      const termin = findeVeranstaltung(terminplaene.value, parseAuswahl(v?.Termin))
      if (!termin) return null
      const bild = roh(v?.Bild?.data ?? v?.Bild)
      return {
        id: v?.id ?? i,
        titel: termin.Thema || 'Veranstaltung',
        tag: termin.Tag || '',
        datum: datumAusIso(termin.Datum),
        von: formatiereUhrzeit(termin.Von),
        bis: formatiereUhrzeit(termin.Bis),
        ort: termin.Ort || '',
        intern: termin.Intern === true,
        beschreibung: v?.Beschreibung || '',
        bild: bildUrl(v?.Bild),
        bildAlt: bild?.alternativeText || termin.Thema || 'Veranstaltungsbild',
      }
    })
    .filter((v) => v && v.datum && !v.intern),
)

const kommende = computed(() =>
  veranstaltungen.value
    .filter((v) => v.datum >= heuteOhneUhrzeit())
    .sort((a, b) => a.datum - b.datum || a.von.localeCompare(b.von)),
)

const vergangene = computed(() =>
  veranstaltungen.value
    .filter((v) => v.datum < heuteOhneUhrzeit())
    .sort((a, b) => b.datum - a.datum || b.von.localeCompare(a.von)),
)

function formatiereDatum(datum) {
  return datum.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function uhrzeit(v) {
  if (v.von && v.bis) return `${v.von} – ${v.bis} Uhr`
  if (v.von) return `ab ${v.von} Uhr`
  return ''
}

async function load() {
  loading.value = true
  errorMsg.value = ''

  if (!client) {
    errorMsg.value = 'Strapi ist nicht konfiguriert (VITE_STRAPI_URL).'
    loading.value = false
    return
  }

  try {
    const [seite, plaene] = await Promise.all([
      client.single('foerderverein-veranstaltung').find({
        populate: {
          Seitentitel: true,
          Veranstaltungen: { populate: { Bild: true } },
        },
      }),
      client.collection('terminplans').find({
        fields: ['Jahr'],
        populate: { Veranstaltungen: true },
        pagination: { pageSize: 100 },
      }),
    ])
    page.value = roh(seite?.data)
    terminplaene.value = extractArray(plaene).map(roh).filter(Boolean)
  } catch (e) {
    console.error('Fehler beim Laden der Veranstaltungen:', e)
    errorMsg.value = 'Die Veranstaltungen konnten nicht geladen werden.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="legal-wrapper">
    <div class="legal-title">
      <h1>{{ seitentitel?.Titel || 'Veranstaltungen' }}</h1>
      <p v-if="seitentitel?.Text" style="white-space: pre-line">{{ seitentitel.Text }}</p>
    </div>

    <div v-if="loading" class="legal-card">
      <p>Veranstaltungen werden geladen...</p>
    </div>

    <div v-else-if="errorMsg" class="legal-card">
      <p>{{ errorMsg }}</p>
    </div>

    <template v-else>
      <section>
        <h2 class="section-title">Kommende Veranstaltungen</h2>

        <div v-if="!kommende.length" class="legal-card">
          <p>Zurzeit sind keine Veranstaltungen geplant.</p>
        </div>

        <div v-else class="event-list">
          <article v-for="v in kommende" :key="v.id" class="event-card" :class="{ 'no-image': !v.bild }">
            <img v-if="v.bild" :src="v.bild" :alt="v.bildAlt" class="event-image" loading="lazy" />

            <div class="event-body">
              <div class="event-date">
                <span v-if="v.tag">{{ v.tag }}, </span>{{ formatiereDatum(v.datum) }}
              </div>
              <h3>{{ v.titel }}</h3>

              <ul class="event-meta">
                <li v-if="uhrzeit(v)">
                  <el-icon><Clock /></el-icon>{{ uhrzeit(v) }}
                </li>
                <li v-if="v.ort">
                  <el-icon><Location /></el-icon>{{ v.ort }}
                </li>
              </ul>

              <p v-if="v.beschreibung" class="event-text">{{ v.beschreibung }}</p>
            </div>
          </article>
        </div>
      </section>

      <section v-if="vergangene.length" class="past">
        <h2 class="section-title">Vergangene Veranstaltungen</h2>

        <div class="event-list">
          <article
            v-for="v in vergangene"
            :key="v.id"
            class="event-card is-past"
            :class="{ 'no-image': !v.bild }"
          >
            <img v-if="v.bild" :src="v.bild" :alt="v.bildAlt" class="event-image" loading="lazy" />

            <div class="event-body">
              <div class="event-date">
                <span v-if="v.tag">{{ v.tag }}, </span>{{ formatiereDatum(v.datum) }}
              </div>
              <h3>{{ v.titel }}</h3>
              <p v-if="v.beschreibung" class="event-text">{{ v.beschreibung }}</p>
            </div>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';

.section-title {
  margin: 0 0 1rem;
  font-size: 1.25rem;
  color: var(--brand);
}

.past {
  margin-top: 2.5rem;
}

.event-list {
  display: grid;
  gap: 1.25rem;
}

.event-card {
  display: grid;
  grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
  background: var(--surface);
  border: 1px solid rgba(17, 24, 39, 0.06);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow);
}

.event-card.no-image {
  grid-template-columns: 1fr;
}

.event-image {
  width: 100%;
  height: 100%;
  min-height: 200px;
  max-height: 280px;
  object-fit: cover;
  display: block;
  background: #edf2f7;
}

.event-body {
  padding: 1.1rem 1.3rem 1.3rem;
}

.event-date {
  display: inline-block;
  background: rgba(176, 0, 0, 0.08);
  color: var(--brand);
  border-radius: 999px;
  padding: 0.3rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 700;
}

.event-body h3 {
  margin: 0.7rem 0 0.5rem;
  font-size: 1.3rem;
  color: var(--text);
}

.event-meta {
  list-style: none;
  margin: 0 0 0.75rem;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.2rem;
  color: var(--text-muted);
  font-size: 0.95rem;
}

.event-meta li {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.event-text {
  margin: 0;
  line-height: 1.7;
  color: var(--text);
  white-space: pre-line;
}

.event-card.is-past {
  opacity: 0.8;
}

.event-card.is-past .event-image {
  filter: grayscale(0.4);
  max-height: 200px;
  min-height: 160px;
}

@media (max-width: 720px) {
  .event-card {
    grid-template-columns: 1fr;
  }

  .event-image {
    max-height: 240px;
  }
}
</style>
