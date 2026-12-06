<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { extractArray, roh, setupStrapiClient } from '@/utils/terminplan'
import { bildAlt, bildUrl, formatiereDatum } from '@/utils/projekte'
import {
  EINSATZCHRONIK_PFAD,
  alarmzeit,
  einsatzart,
  fahrzeuge,
  formatiereDauer,
} from '@/utils/einsaetze'

const route = useRoute()
const client = setupStrapiClient()

const einsatz = ref(null)
const loading = ref(true)
const errorMsg = ref('')

/* Kommt man aus der (gefilterten) Chronik, führt "Zurück" wieder dorthin –
   inklusive Filter. vue-router legt die vorige Adresse in history.state ab. */
const zurueckLink = computed(() => {
  route.fullPath // bei Navigation neu berechnen
  const vorher = window.history.state?.back
  return typeof vorher === 'string' && vorher.split('?')[0] === EINSATZCHRONIK_PFAD
    ? vorher
    : EINSATZCHRONIK_PFAD
})

const art = computed(() => einsatzart(einsatz.value?.Einsatzart))

/* Datenschutz: Galerie zeigt nur die von Strapi verkleinerten Formate –
   diese werden neu kodiert und enthalten keine EXIF-/GPS-Metadaten mehr.
   Das Original kann Metadaten behalten und wird daher nie verlinkt. */
function format(media, ...formate) {
  const datei = roh(media)
  const name = formate.find((f) => datei?.formats?.[f]?.url)
  return name ? bildUrl(media, name) : null
}

const bilder = computed(() =>
  extractArray(einsatz.value?.Bilder)
    .map((m) => ({
      vorschau: format(m, 'small', 'thumbnail'),
      voll: format(m, 'large', 'medium', 'small', 'thumbnail'),
      alt: bildAlt(m, 'Foto vom Einsatz'),
    }))
    .filter((b) => b.voll),
)

const steckbrief = computed(() => {
  const e = einsatz.value
  if (!e) return []
  return [
    { label: 'Einsatznummer', wert: e.Einsatznummer },
    { label: 'Datum', wert: formatiereDatum(e.Datum) },
    { label: 'Alarmierung', wert: alarmzeit(e) },
    { label: 'Einsatzdauer', wert: formatiereDauer(e.EinsatzdauerMinuten) },
    { label: 'Stichwort', wert: e.Stichwort, stichwort: true },
    { label: 'Einsatzort', wert: e.Einsatzort },
  ].filter((eintrag) => eintrag.wert)
})

const fahrzeugListe = computed(() => fahrzeuge(einsatz.value))

async function load(slug) {
  loading.value = true
  errorMsg.value = ''
  einsatz.value = null

  if (!client) {
    errorMsg.value = 'Strapi ist nicht konfiguriert (VITE_STRAPI_URL).'
    loading.value = false
    return
  }

  try {
    const res = await client.collection('einsaetze').find({
      filters: { Slug: { $eq: slug } },
      populate: { Fahrzeuge: true, Bilder: true },
      pagination: { pageSize: 1 },
    })
    einsatz.value = roh(extractArray(res)[0])
  } catch (e) {
    console.error('Fehler beim Laden des Einsatzes:', e)
    errorMsg.value = 'Der Einsatz konnte nicht geladen werden.'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.slug,
  (slug) => {
    if (slug) load(Array.isArray(slug) ? slug[0] : slug)
  },
  { immediate: true },
)
</script>

<template>
  <div class="legal-wrapper">
    <router-link class="back-link" :to="zurueckLink">← Zurück zur Einsatzchronik</router-link>

    <div v-if="loading" class="legal-card">
      <p>Einsatz wird geladen...</p>
    </div>

    <div v-else-if="errorMsg" class="legal-card">
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="!einsatz" class="legal-card">
      <h2>Einsatz nicht gefunden</h2>
      <p>Der ausgewählte Einsatz existiert nicht (mehr).</p>
    </div>

    <article v-else class="einsatz-detail" :class="art.klasse">
      <header class="einsatz-header">
        <span class="art-symbol" aria-hidden="true">{{ art.symbol }}</span>
        <div>
          <span class="art-badge">{{ art.label }}</span>
          <h1>{{ einsatz.Kurzbeschreibung }}</h1>
          <p class="einsatz-unterzeile">
            <time v-if="einsatz.Datum" :datetime="einsatz.Datum">
              {{ formatiereDatum(einsatz.Datum) }}
            </time>
            <span v-if="einsatz.Einsatzort"> · {{ einsatz.Einsatzort }}</span>
          </p>
        </div>
      </header>

      <div class="einsatz-layout">
        <aside class="einsatz-aside">
          <div class="legal-card steckbrief">
            <h2>Einsatzdaten</h2>
            <dl>
              <div>
                <dt>Einsatzart</dt>
                <dd><span class="art-badge">{{ art.symbol }} {{ art.label }}</span></dd>
              </div>
              <div v-for="eintrag in steckbrief" :key="eintrag.label">
                <dt>{{ eintrag.label }}</dt>
                <dd>
                  <span v-if="eintrag.stichwort" class="stichwort">{{ eintrag.wert }}</span>
                  <template v-else>{{ eintrag.wert }}</template>
                </dd>
              </div>
              <div v-if="fahrzeugListe.length">
                <dt>Eingesetzte Fahrzeuge</dt>
                <dd>
                  <ul class="fahrzeug-liste">
                    <li v-for="f in fahrzeugListe" :key="f">{{ f }}</li>
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        <div class="einsatz-main">
          <section class="legal-card">
            <h2>Einsatzbericht</h2>
            <p v-if="einsatz.Bericht" class="preline">{{ einsatz.Bericht }}</p>
            <p v-else class="kein-bericht">Zu diesem Einsatz liegt noch kein Bericht vor.</p>
          </section>

          <section v-if="bilder.length" class="legal-card">
            <h2>Fotos</h2>
            <div class="galerie">
              <el-image
                v-for="(b, i) in bilder"
                :key="b.voll"
                :src="b.vorschau || b.voll"
                :alt="b.alt"
                :preview-src-list="bilder.map((x) => x.voll)"
                :initial-index="i"
                fit="cover"
                lazy
                preview-teleported
                hide-on-click-modal
              />
            </div>
          </section>
        </div>
      </div>

      <p class="datenschutz-hinweis">
        <el-icon aria-hidden="true"><Lock /></el-icon>
        <span>
          Aus Rücksicht auf die Betroffenen veröffentlichen wir keine Namen, genauen Adressen oder
          Kennzeichen. Fotos wählen wir so aus, dass keine Personen oder Kennzeichen erkennbar sind.
        </span>
      </p>
    </article>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';
@import '@/assets/einsaetze.css';

.back-link {
  display: inline-block;
  margin-bottom: 1.25rem;
  color: var(--brand);
  font-weight: 600;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.einsatz-header {
  display: flex;
  align-items: flex-start;
  gap: 1.1rem;
  padding-left: 1rem;
  border-left: 5px solid var(--art-farbe);
}

.einsatz-header .art-symbol {
  width: 3.5rem;
  height: 3.5rem;
  font-size: 1.8rem;
}

.einsatz-header h1 {
  margin: 0.6rem 0 0.4rem;
  font-size: clamp(1.6rem, 3.6vw, 2.3rem);
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--text);
}

.einsatz-unterzeile {
  margin: 0;
  color: var(--text-muted);
  font-size: 1.02rem;
}

.einsatz-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 1.25rem;
  margin-top: 1.75rem;
  align-items: start;
}

.einsatz-main {
  grid-column: 1;
  grid-row: 1;
}

.einsatz-aside {
  grid-column: 2;
  position: sticky;
  top: 1rem;
}

/* Einsatzdaten */
.steckbrief dl {
  margin: 0;
  display: grid;
  gap: 0.75rem;
}

.steckbrief dt {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.steckbrief dd {
  margin: 0.2rem 0 0;
  font-weight: 600;
  color: var(--text);
}

.steckbrief .fahrzeug-liste {
  margin-top: 0.15rem;
}

.kein-bericht {
  color: var(--text-muted);
  font-style: italic;
}

/* Galerie */
.galerie {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.75rem;
}

.galerie :deep(.el-image) {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 12px;
  overflow: hidden;
  cursor: zoom-in;
  background: #edf2f7;
}

@media (max-width: 860px) {
  .einsatz-layout {
    grid-template-columns: 1fr;
  }

  .einsatz-main,
  .einsatz-aside {
    grid-column: 1;
    grid-row: auto;
    position: static;
  }
}

@media (max-width: 560px) {
  .einsatz-header {
    padding-left: 0.75rem;
  }

  .einsatz-header .art-symbol {
    display: none;
  }
}
</style>
