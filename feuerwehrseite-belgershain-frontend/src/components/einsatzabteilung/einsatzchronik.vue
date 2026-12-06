<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { setupStrapiClient } from '@/utils/terminplan'
import { formatiereDatum } from '@/utils/projekte'
import {
  EINSATZARTEN,
  alarmzeit,
  anzahlText,
  einsatzJahr,
  einsatzPfad,
  einsatzart,
  einsatzartAusParam,
  fahrzeuge,
  filtereEinsaetze,
  formatiereDauer,
  gruppiereNachJahr,
  ladeAlleEinsaetze,
  sortiereEinsaetze,
  verfuegbareJahre,
} from '@/utils/einsaetze'

const route = useRoute()
const router = useRouter()
const client = setupStrapiClient()

const einsaetze = ref([])
const loading = ref(true)
const errorMsg = ref('')

/* Filter stehen im URL-Query (?art=thl&jahr=2026), damit sie beim
   Zurückkehren von der Detailseite und beim Teilen erhalten bleiben. */
function setzeQuery(teil) {
  const query = { ...route.query, ...teil }
  for (const key of Object.keys(query)) {
    if (query[key] === undefined) delete query[key]
  }
  router.replace({ query })
}

const artFilter = computed({
  get: () => einsatzartAusParam(route.query.art)?.key ?? null,
  set: (key) => setzeQuery({ art: key ? einsatzart(key).param : undefined }),
})

const jahrFilter = computed(() => {
  const jahr = Number(route.query.jahr)
  return Number.isInteger(jahr) && jahr > 1900 ? jahr : null
})

/* el-select braucht einen Nicht-null-Wert für "Alle Jahre" */
const jahrAuswahl = computed({
  get: () => jahrFilter.value ?? 0,
  set: (jahr) => setzeQuery({ jahr: jahr ? String(jahr) : undefined }),
})

function filterZuruecksetzen() {
  setzeQuery({ art: undefined, jahr: undefined })
}

const sortiert = computed(() =>
  sortiereEinsaetze(einsaetze.value).map((e) => ({
    ...e,
    art: einsatzart(e.Einsatzart),
    zeit: alarmzeit(e),
    dauer: formatiereDauer(e.EinsatzdauerMinuten),
    datumText: formatiereDatum(e.Datum),
    fahrzeugListe: fahrzeuge(e),
  })),
)

const jahre = computed(() =>
  verfuegbareJahre(sortiert.value).map((jahr) => ({
    jahr,
    anzahl: sortiert.value.filter((e) => einsatzJahr(e) === jahr).length,
  })),
)

/* Anzahl je Einsatzart bezieht sich auf das gewählte Jahr */
const artOptionen = computed(() => {
  const imJahr = filtereEinsaetze(sortiert.value, { jahr: jahrFilter.value })
  return [
    { key: null, label: 'Alle', symbol: '', anzahl: imJahr.length },
    ...EINSATZARTEN.map((a) => ({
      ...a,
      anzahl: imJahr.filter((e) => e.art.key === a.key).length,
    })),
  ]
})

const sichtbar = computed(() =>
  filtereEinsaetze(sortiert.value, { art: artFilter.value, jahr: jahrFilter.value }),
)

const gruppen = computed(() => gruppiereNachJahr(sichtbar.value))

const ergebnisText = computed(() => {
  let text = anzahlText(sichtbar.value.length)
  if (jahrFilter.value) text += ` im Jahr ${jahrFilter.value}`
  if (artFilter.value) text += ` · ${einsatzart(artFilter.value).label}`
  return text
})

async function load() {
  loading.value = true
  errorMsg.value = ''

  if (!client) {
    errorMsg.value = 'Strapi ist nicht konfiguriert (VITE_STRAPI_URL).'
    loading.value = false
    return
  }

  try {
    einsaetze.value = await ladeAlleEinsaetze(client)
  } catch (e) {
    console.error('Fehler beim Laden der Einsätze:', e)
    errorMsg.value = 'Die Einsätze konnten nicht geladen werden.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="legal-wrapper">
    <div class="legal-title">
      <h1>Einsatzchronik</h1>
      <p>
        Hier finden Sie die Einsätze der Freiwilligen Feuerwehr Belgershain – die neuesten zuerst.
      </p>
    </div>

    <div v-if="loading" class="legal-card">
      <p>Einsätze werden geladen...</p>
    </div>

    <div v-else-if="errorMsg" class="legal-card">
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="!einsaetze.length" class="legal-card">
      <p>Zurzeit sind keine Einsätze hinterlegt.</p>
    </div>

    <template v-else>
      <div class="filter-bereich">
        <div class="filter-leiste" role="group" aria-label="Einsätze nach Einsatzart filtern">
          <button
            v-for="option in artOptionen"
            :key="option.key ?? 'alle'"
            type="button"
            class="filter-chip"
            :class="[option.klasse, { aktiv: artFilter === option.key }]"
            :aria-pressed="artFilter === option.key"
            @click="artFilter = option.key"
          >
            <span v-if="option.symbol" aria-hidden="true">{{ option.symbol }}</span>
            {{ option.label }}
            <span class="anzahl">{{ option.anzahl }}</span>
          </button>
        </div>

        <el-select
          v-model="jahrAuswahl"
          class="jahr-filter"
          aria-label="Einsätze nach Jahr filtern"
        >
          <el-option :value="0" label="Alle Jahre" />
          <el-option
            v-for="j in jahre"
            :key="j.jahr"
            :value="j.jahr"
            :label="`${j.jahr} (${j.anzahl})`"
          />
        </el-select>
      </div>

      <p class="ergebnis" aria-live="polite">{{ ergebnisText }}</p>

      <div v-if="!sichtbar.length" class="legal-card leer">
        <p>Für diese Auswahl gibt es keine Einsätze.</p>
        <button type="button" class="link-button" @click="filterZuruecksetzen">
          Filter zurücksetzen
        </button>
      </div>

      <section
        v-for="gruppe in gruppen"
        :key="gruppe.jahr ?? 'ohne-datum'"
        class="jahr-gruppe"
      >
        <h2 class="jahr-titel">
          {{ gruppe.jahr ?? 'Ohne Datum' }}
          <span>{{ anzahlText(gruppe.einsaetze.length) }}</span>
        </h2>

        <ol class="einsatz-liste">
          <li v-for="e in gruppe.einsaetze" :key="e.documentId || e.id">
            <router-link :to="einsatzPfad(e)" class="einsatz-karte" :class="e.art.klasse">
              <span class="art-symbol" aria-hidden="true">{{ e.art.symbol }}</span>

              <div class="einsatz-inhalt">
                <div class="einsatz-meta">
                  <time v-if="e.datumText" :datetime="e.Datum">{{ e.datumText }}</time>
                  <span v-if="e.zeit">{{ e.zeit }}</span>
                  <span v-if="e.Einsatznummer">Nr. {{ e.Einsatznummer }}</span>
                </div>

                <h3>
                  <span v-if="e.Stichwort" class="stichwort">{{ e.Stichwort }}</span>
                  {{ e.Kurzbeschreibung }}
                </h3>

                <div class="einsatz-details">
                  <span class="art-badge">{{ e.art.label }}</span>
                  <span v-if="e.Einsatzort" class="detail">
                    <el-icon aria-hidden="true"><Location /></el-icon>{{ e.Einsatzort }}
                  </span>
                  <span v-if="e.dauer" class="detail">
                    <el-icon aria-hidden="true"><Timer /></el-icon>{{ e.dauer }}
                  </span>
                </div>

                <ul
                  v-if="e.fahrzeugListe.length"
                  class="fahrzeug-liste"
                  aria-label="Eingesetzte Fahrzeuge"
                >
                  <li v-for="f in e.fahrzeugListe" :key="f">{{ f }}</li>
                </ul>
              </div>

              <span class="pfeil" aria-hidden="true">→</span>
            </router-link>
          </li>
        </ol>
      </section>

      <p class="datenschutz-hinweis">
        <el-icon aria-hidden="true"><Lock /></el-icon>
        <span>
          Aus Rücksicht auf die Betroffenen veröffentlichen wir keine Namen, genauen Adressen oder
          Kennzeichen und nennen den Einsatzort nur grob.
        </span>
      </p>
    </template>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';
@import '@/assets/einsaetze.css';

/* Filter */
.filter-bereich {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem 1rem;
  margin-bottom: 1rem;
}

.filter-leiste {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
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

.filter-chip:hover {
  border-color: var(--art-farbe, var(--brand));
}

.filter-chip.aktiv {
  background: var(--art-hell, var(--brand));
  border-color: var(--art-farbe, var(--brand));
  color: var(--art-text, #fff);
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

.filter-chip.aktiv:not([class*='art-']) .anzahl {
  background: rgba(255, 255, 255, 0.25);
}

.jahr-filter {
  width: 170px;
}

.ergebnis {
  margin: 0 0 1.5rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.92rem;
}

.leer {
  text-align: center;
}

.link-button {
  margin-top: 0.75rem;
  border: none;
  background: none;
  padding: 0;
  color: var(--brand);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.link-button:hover {
  text-decoration: underline;
}

/* Jahresgruppen */
.jahr-gruppe + .jahr-gruppe {
  margin-top: 2rem;
}

.jahr-titel {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin: 0 0 0.85rem;
  padding-bottom: 0.4rem;
  border-bottom: 2px solid rgba(176, 0, 0, 0.15);
  font-size: 1.5rem;
  color: var(--text);
}

.jahr-titel span {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-muted);
}

/* Einsatzkarten */
.einsatz-liste {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.85rem;
}

.einsatz-karte {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.2rem;
  background: var(--surface);
  border: 1px solid rgba(17, 24, 39, 0.06);
  border-left: 5px solid var(--art-farbe);
  border-radius: 14px;
  box-shadow: var(--shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.einsatz-karte:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.12);
}

.einsatz-karte:focus-visible {
  outline: 3px solid rgba(176, 0, 0, 0.35);
  outline-offset: 3px;
}

.einsatz-inhalt {
  flex: 1;
  min-width: 0;
}

.einsatz-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}

.einsatz-karte h3 {
  margin: 0.35rem 0 0.55rem;
  font-size: 1.12rem;
  line-height: 1.4;
  color: var(--text);
}

.einsatz-karte h3 .stichwort {
  margin-right: 0.35rem;
  vertical-align: 0.1em;
}

.einsatz-details {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 1rem;
  margin-bottom: 0.6rem;
}

.detail {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.pfeil {
  align-self: center;
  color: var(--brand);
  font-size: 1.25rem;
  font-weight: 700;
  transition: transform 0.2s ease;
}

.einsatz-karte:hover .pfeil {
  transform: translateX(3px);
}

@media (max-width: 560px) {
  .einsatz-karte {
    gap: 0.75rem;
    padding: 0.9rem 1rem;
  }

  .art-symbol {
    width: 2.25rem;
    height: 2.25rem;
    font-size: 1.1rem;
  }

  .pfeil {
    display: none;
  }
}
</style>
