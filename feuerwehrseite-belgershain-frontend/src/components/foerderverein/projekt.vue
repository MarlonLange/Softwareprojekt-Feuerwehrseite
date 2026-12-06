<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { extractArray, roh, setupStrapiClient } from '@/utils/terminplan'
import {
  PROJEKTE_PFAD,
  bildAlt,
  bildUrl,
  formatiereDatum,
  normalisiereStatus,
  sichererLink,
  statusKlasse,
} from '@/utils/projekte'

const route = useRoute()
const client = setupStrapiClient()

const projekt = ref(null)
const loading = ref(true)
const errorMsg = ref('')

const status = computed(() => normalisiereStatus(projekt.value?.Projektstatus))
const spendenlink = computed(() => sichererLink(projekt.value?.Spendenlink))

const titelbild = computed(() => bildUrl(projekt.value?.Bild, 'large'))

/** Galerie-Bilder als Vorschau (klein) und Vollbild (Original). */
function galerie(medien, altFallback) {
  return extractArray(medien)
    .map((m) => ({
      vorschau: bildUrl(m, 'small'),
      voll: bildUrl(m),
      alt: bildAlt(m, altFallback),
    }))
    .filter((b) => b.voll)
}

const bilder = computed(() => galerie(projekt.value?.Bilder, projekt.value?.Titel || 'Projektbild'))

const abschnitte = computed(() =>
  extractArray(projekt.value?.Abschnitte)
    .map(roh)
    .filter(Boolean)
    .map((a, i) => ({
      id: a.id ?? i,
      titel: a.Titel || '',
      datum: formatiereDatum(a.Datum),
      status: a.Status ? normalisiereStatus(a.Status) : null,
      text: a.Text || '',
      bilder: galerie(a.Bilder, a.Titel || 'Bild zum Projektabschnitt'),
    })),
)

const steckbrief = computed(() => {
  const p = projekt.value
  if (!p) return []
  const start = formatiereDatum(p.Startdatum)
  const ende = formatiereDatum(p.Abschlussdatum)
  return [
    start && { label: status.value === 'Geplant' ? 'Geplanter Start' : 'Start', wert: start },
    ende && {
      label: status.value === 'Abgeschlossen' ? 'Abgeschlossen am' : 'Geplanter Abschluss',
      wert: ende,
    },
  ].filter(Boolean)
})

async function load(slug) {
  loading.value = true
  errorMsg.value = ''
  projekt.value = null

  if (!client) {
    errorMsg.value = 'Strapi ist nicht konfiguriert (VITE_STRAPI_URL).'
    loading.value = false
    return
  }

  try {
    const res = await client.collection('projekts').find({
      filters: { Slug: { $eq: slug } },
      populate: {
        Bild: true,
        Bilder: true,
        Abschnitte: { populate: { Bilder: true } },
      },
      pagination: { pageSize: 1 },
    })
    projekt.value = roh(extractArray(res)[0])
  } catch (e) {
    console.error('Fehler beim Laden des Projekts:', e)
    errorMsg.value = 'Das Projekt konnte nicht geladen werden.'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.slug,
  (slug) => load(Array.isArray(slug) ? slug[0] : slug),
  { immediate: true },
)
</script>

<template>
  <div class="legal-wrapper">
    <router-link class="back-link" :to="PROJEKTE_PFAD">← Zurück zu „Unsere Projekte“</router-link>

    <div v-if="loading" class="legal-card">
      <p>Projekt wird geladen...</p>
    </div>

    <div v-else-if="errorMsg" class="legal-card">
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="!projekt" class="legal-card">
      <h2>Projekt nicht gefunden</h2>
      <p>Das ausgewählte Projekt existiert nicht (mehr).</p>
    </div>

    <article v-else class="project-detail">
      <header class="project-header">
        <span class="status-badge" :class="statusKlasse(status)">{{ status }}</span>
        <h1>{{ projekt.Titel }}</h1>
        <p v-if="projekt.Kurzbeschreibung" class="project-intro">{{ projekt.Kurzbeschreibung }}</p>
      </header>

      <img
        v-if="titelbild"
        :src="titelbild"
        :alt="bildAlt(projekt.Bild, projekt.Titel || 'Projektbild')"
        class="project-detail-image"
      />

      <div class="project-layout">
        <aside class="project-aside">
          <div class="legal-card steckbrief">
            <h2>Steckbrief</h2>
            <dl>
              <div>
                <dt>Status</dt>
                <dd>
                  <span class="status-badge" :class="statusKlasse(status)">{{ status }}</span>
                </dd>
              </div>
              <div v-for="eintrag in steckbrief" :key="eintrag.label">
                <dt>{{ eintrag.label }}</dt>
                <dd>{{ eintrag.wert }}</dd>
              </div>
            </dl>
          </div>

          <div v-if="spendenlink" class="legal-card spenden">
            <h2>Projekt unterstützen</h2>
            <p>Mit Ihrer Spende helfen Sie uns, dieses Projekt umzusetzen.</p>
            <a :href="spendenlink" class="spenden-button" target="_blank" rel="noopener noreferrer">
              <el-icon><Present /></el-icon>Jetzt spenden
            </a>
          </div>
        </aside>

        <div class="project-main">
          <section v-if="projekt.Projektziel" class="legal-card">
            <h2>Projektziel</h2>
            <p class="preline">{{ projekt.Projektziel }}</p>
          </section>

          <section v-if="abschnitte.length" class="legal-card">
            <h2>Projektverlauf</h2>
            <ol class="timeline">
              <li
                v-for="a in abschnitte"
                :key="a.id"
                class="timeline-item"
                :class="a.status ? statusKlasse(a.status) + '-punkt' : ''"
              >
                <div class="timeline-kopf">
                  <span v-if="a.datum" class="timeline-datum">{{ a.datum }}</span>
                  <span v-if="a.status" class="status-badge" :class="statusKlasse(a.status)">
                    {{ a.status }}
                  </span>
                </div>
                <h3>{{ a.titel }}</h3>
                <p v-if="a.text" class="preline">{{ a.text }}</p>
                <div v-if="a.bilder.length" class="galerie klein">
                  <el-image
                    v-for="(b, i) in a.bilder"
                    :key="b.voll"
                    :src="b.vorschau || b.voll"
                    :alt="b.alt"
                    :preview-src-list="a.bilder.map((x) => x.voll)"
                    :initial-index="i"
                    fit="cover"
                    lazy
                    preview-teleported
                    hide-on-click-modal
                  />
                </div>
              </li>
            </ol>
          </section>

          <section v-if="bilder.length" class="legal-card">
            <h2>Bilder</h2>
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
    </article>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';
@import '@/assets/projekte.css';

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

.project-header h1 {
  margin: 0.75rem 0 0.6rem;
  font-size: clamp(1.75rem, 4vw, 2.6rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--text);
}

.project-intro {
  margin: 0;
  max-width: 70ch;
  font-size: 1.08rem;
  line-height: 1.7;
  color: var(--text-muted);
}

.project-detail-image {
  width: 100%;
  max-height: 440px;
  object-fit: cover;
  border-radius: 16px;
  margin: 1.5rem 0 0;
  background: #edf2f7;
  box-shadow: var(--shadow);
}

.project-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 1.25rem;
  margin-top: 1.5rem;
  align-items: start;
}

.project-main {
  grid-column: 1;
  grid-row: 1;
}

.project-aside {
  grid-column: 2;
  position: sticky;
  top: 1rem;
}

/* Steckbrief */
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

.spenden p {
  margin-bottom: 1rem;
  font-size: 0.97rem;
}

.legal-card .spenden-button,
.legal-card .spenden-button:visited {
  color: #fff;
}

.legal-card .spenden-button:hover {
  text-decoration: none;
}

/* Projektverlauf */
.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
}

.timeline-item {
  position: relative;
  padding: 0 0 1.5rem 1.6rem;
  border-left: 2px solid rgba(176, 0, 0, 0.2);
  margin-left: 0.4rem;
}

.timeline-item:last-child {
  padding-bottom: 0.25rem;
  border-left-color: transparent;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 0.15rem;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--surface);
  border: 2px solid var(--brand);
}

.timeline-item.status-abgeschlossen-punkt::before {
  background: var(--brand);
}

.timeline-item.status-geplant-punkt::before {
  border-style: dashed;
}

.timeline-kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.timeline-datum {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--brand);
}

.timeline-item h3 {
  margin: 0.35rem 0 0.4rem;
  font-size: 1.1rem;
  color: var(--text);
}

/* Galerie */
.galerie {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.75rem;
}

.galerie.klein {
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  margin-top: 0.75rem;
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
  .project-layout {
    grid-template-columns: 1fr;
  }

  .project-main,
  .project-aside {
    grid-column: 1;
    grid-row: auto;
    position: static;
  }
}
</style>
