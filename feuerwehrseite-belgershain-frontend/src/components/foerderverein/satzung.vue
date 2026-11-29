<script setup>
import { strapi } from "@strapi/client"
import { ref, onMounted, computed } from "vue"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const page = ref(null)
const loading = ref(true)
const errorMsg = ref("")

const hasOpenedSatzung = ref(false)
const confirmedRead = ref(false)
const showPreview = ref(false)

const data = computed(() => page.value?.attributes ?? page.value ?? null)

function normalizeFile(field) {
  if (!field) return null

  // { data: { attributes: { url, name, mime } } }
  if (field?.data?.attributes) {
    const a = field.data.attributes
    return { url: a.url, name: a.name || "Download", mime: a.mime }
  }

  // { url, name, mime }
  if (field?.url) {
    return { url: field.url, name: field.name || "Download", mime: field.mime }
  }

  // Arrays
  if (Array.isArray(field) && field.length) return normalizeFile(field[0])

  // { data: [ { attributes: {...} } ] }
  if (Array.isArray(field?.data) && field.data.length) {
    const first = field.data[0]
    const a = first?.attributes || {}
    return { url: a.url, name: a.name || "Download", mime: a.mime }
  }

  return null
}

const baseURL = computed(() =>
  `${import.meta.env.VITE_STRAPI_URL}`.replace(/\/$/, "")
)

function toAbsoluteUrl(maybeRelativeUrl) {
  if (!maybeRelativeUrl) return ""
  if (/^https?:\/\//i.test(maybeRelativeUrl)) return maybeRelativeUrl
  return `${baseURL.value}${maybeRelativeUrl.startsWith("/") ? "" : "/"}${maybeRelativeUrl}`
}

const satzungFile = computed(() => normalizeFile(data.value?.SatzungPDF))
const antragFile = computed(() => normalizeFile(data.value?.MitgliedsantragPDF))

const satzungUrl = computed(() => toAbsoluteUrl(satzungFile.value?.url))
const antragUrl = computed(() => toAbsoluteUrl(antragFile.value?.url))

const canCheck = computed(() => hasOpenedSatzung.value)
const canProceed = computed(() => confirmedRead.value && hasOpenedSatzung.value)

function openSatzung() {
  if (!satzungUrl.value) return
  hasOpenedSatzung.value = true
  window.open(satzungUrl.value, "_blank", "noopener,noreferrer")
}

function downloadAntrag() {
  if (!canProceed.value || !antragUrl.value) return
  window.open(antragUrl.value, "_blank", "noopener,noreferrer")
}

async function load() {
  loading.value = true
  errorMsg.value = ""

  try {
    const res = await client.single("satzung").find({
      populate: {
        Seitentitel: true,
        Textabschnitt: true,
        SatzungPDF: true,
        MitgliedsantragPDF: true,
        WeitereDokumente: { populate: ["Datei"] },
      },
    })

    console.log("Satzung response:", res)
    page.value = res?.data ?? null
  } catch (e) {
    errorMsg.value =
      "Konnte die Inhalte nicht laden. Prüfe bitte Strapi-URL/Token und den Single-Type-Namen (satzung)."
    console.error(e)
  } finally {
    loading.value = false
  }
}

// Weitere Dokumente (wiederholbare Komponente "WeitereDokumente" im Single-Type "satzung")
const dokumenteListe = computed(() =>
  (Array.isArray(data.value?.WeitereDokumente) ? data.value.WeitereDokumente : [])
    .map((d, i) => {
      const a = d?.attributes ?? d ?? {}
      const file = normalizeFile(a.Datei)
      return {
        id: d?.id ?? i,
        titel: a.Titel,
        beschreibung: a.Beschreibung,
        datum: a.Datum,
        url: toAbsoluteUrl(file?.url),
        endung: (file?.name?.split(".").pop() || "").toUpperCase(),
      }
    })
    .filter((d) => d.url)
    .sort((a, b) => (b.datum || "").localeCompare(a.datum || ""))
)

function formatDatum(datum) {
  if (!datum) return ""
  const d = new Date(datum)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" })
}

const hasTextabschnitte = computed(() => {
  if (!Array.isArray(data.value?.Textabschnitt)) return false
  return data.value.Textabschnitt.some(
    (t) => t?.Titel?.trim() || t?.Text?.trim()
  )
})

onMounted(load)
</script>

<template>
  <div class="page-wrap">
    <!-- Header -->
    <div class="header">
      <div v-if="data" class="title">
        <h1>{{ data?.Seitentitel?.Titel }}</h1>
        <p v-if="data?.Seitentitel?.Text" class="subtitle" style="white-space: pre-line;">
          {{ data.Seitentitel.Text }}
        </p>
      </div>
    </div>

    <!-- States -->
    <div v-if="loading" class="state">
      <div class="spinner" aria-hidden="true"></div>
      <p>Lade Inhalte…</p>
    </div>

    <div v-else-if="errorMsg" class="state error">
      <p><strong>Fehler:</strong> {{ errorMsg }}</p>
    </div>

    <template v-else>
      <!-- Content cards -->
      <div class="grid">
        <!-- Satzung -->
        <section class="card">
          <div class="card-head">
            <h2>Satzung</h2>
            <p class="hint">
              Die Satzung muss geöffnet und bestätigt werden, bevor der Antrag heruntergeladen werden kann.
            </p>
          </div>

          <div class="actions">
            <button class="btn primary" :disabled="!satzungUrl" @click="openSatzung">
              Satzung öffnen / herunterladen
            </button>

            <button class="btn ghost" :disabled="!satzungUrl" @click="showPreview = !showPreview">
              {{ showPreview ? "Vorschau schließen" : "Vorschau anzeigen" }}
            </button>
          </div>

          <div class="confirm">
            <label class="checkbox">
              <input type="checkbox" :disabled="!canCheck" v-model="confirmedRead" />
              <span>Ich habe die Satzung gelesen und zur Kenntnis genommen.</span>
            </label>

            <p v-if="!hasOpenedSatzung" class="micro">
              Hinweis: Die Checkbox wird erst aktiv, nachdem du die Satzung geöffnet hast.
            </p>
          </div>

          <p v-if="!satzungUrl" class="micro warn">
            Keine Satzungs-PDF im CMS hinterlegt (Feld: <code>SatzungPDF</code>).
          </p>
        </section>

        <!-- Mitgliedsantrag -->
        <section class="card">
          <div class="card-head">
            <h2>Mitgliedsantrag</h2>
            <p class="hint">Das PDF enthält Eingabefelder und kann am Rechner direkt ausgefüllt werden.</p>
          </div>

          <div class="actions">
            <button class="btn primary" :disabled="!canProceed || !antragUrl" @click="downloadAntrag">
              Antrag herunterladen
            </button>
          </div>

          <div class="status">
            <div class="pill" :class="{ ok: hasOpenedSatzung }">
              <span class="dot" aria-hidden="true"></span>
              Satzung geöffnet
            </div>
            <div class="pill" :class="{ ok: confirmedRead }">
              <span class="dot" aria-hidden="true"></span>
              Lesen bestätigt
            </div>
          </div>

          <p v-if="hasOpenedSatzung && !confirmedRead" class="micro">
            Bitte bestätige das Lesen der Satzung, um den Antrag freizuschalten.
          </p>

          <p v-if="!antragUrl" class="micro warn">
            Kein Antrag-PDF im CMS hinterlegt (Feld: <code>MitgliedsantragPDF</code>).
          </p>
        </section>
      </div>

      <!-- Fullwidth Vorschau unten -->
      <section v-if="showPreview && satzungUrl" class="preview-wide card">
        <div class="preview-wide-head">
          <h2>Satzung Vorschau</h2>
          <button class="btn ghost" @click="showPreview = false">Vorschau schließen</button>
        </div>

        <div class="preview-wide-frame">
          <iframe :src="satzungUrl" title="Satzung Vorschau" loading="lazy"></iframe>
        </div>
      </section>

      <!-- Optional Textabschnitte -->
      <div v-if="hasTextabschnitte" class="sections">
        <div v-for="t in data.Textabschnitt" :key="t.id" class="legal-card">
          <h3 v-if="t.Titel">{{ t.Titel }}</h3>
          <p v-if="t.Text" style="white-space: pre-line;">{{ t.Text }}</p>
        </div>
      </div>

      <!-- Weitere Dokumente -->
      <section class="card documents">
        <div class="card-head">
          <h2>Weitere Dokumente</h2>
        </div>

        <p v-if="!dokumenteListe.length" class="micro">Aktuell sind keine weiteren Dokumente verfügbar.</p>

        <ul v-else class="doc-list">
          <li v-for="d in dokumenteListe" :key="d.id" class="doc-item">
            <div class="doc-info">
              <span class="doc-title">{{ d.titel }}</span>
              <span v-if="d.datum || d.endung" class="doc-meta">
                <template v-if="d.datum">Stand: {{ formatDatum(d.datum) }}</template>
                <template v-if="d.datum && d.endung"> · </template>
                <template v-if="d.endung">{{ d.endung }}</template>
              </span>
              <p v-if="d.beschreibung" class="doc-desc">{{ d.beschreibung }}</p>
            </div>
            <a class="btn primary" :href="d.url" target="_blank" rel="noopener noreferrer">
              Öffnen / herunterladen
            </a>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<style scoped>
/* Layout */
.page-wrap {
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px 12px 40px;
}

.header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.title h1 {
  margin: 0;
  font-size: clamp(1.35rem, 2.6vw, 2rem);
  letter-spacing: -0.02em;
}

.subtitle {
  margin: 6px 0 0;
  color: rgba(0, 0, 0, 0.65);
  max-width: 70ch;
}

/* States */
.state {
  display: grid;
  place-items: center;
  gap: 10px;
  padding: 26px 12px;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.7);
}

.state.error {
  border-color: rgba(200, 0, 0, 0.15);
  background: rgba(255, 0, 0, 0.04);
}

.spinner {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 3px solid rgba(0, 0, 0, 0.12);
  border-top-color: rgba(0, 0, 0, 0.55);
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 880px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

/* Cards */
.card {
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.06);
  padding: 14px;
  overflow: hidden;
}

.card-head h2 {
  margin: 0 0 6px;
  font-size: 1.1rem;
}

.hint {
  margin: 0;
  color: rgba(0, 0, 0, 0.62);
}

/* Actions */
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.btn {
  appearance: none;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: #fff;
  border-radius: 12px;
  padding: 10px 12px;
  font-weight: 650;
  cursor: pointer;
  transition: transform 0.06s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.btn:active {
  transform: translateY(1px);
}
.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn.primary {
  background: rgba(64, 158, 255, 0.12);
  border-color: rgba(64, 158, 255, 0.3);
}

.btn.primary:not(:disabled):hover {
  box-shadow: 0 14px 30px rgba(64, 158, 255, 0.18);
}

.btn.ghost {
  background: transparent;
}

/* Confirm */
.confirm {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.07);
}

.checkbox {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  user-select: none;
}

.checkbox input {
  width: 18px;
  height: 18px;
  margin-top: 2px;
}

.micro {
  margin: 8px 0 0;
  font-size: 0.92rem;
  color: rgba(0, 0, 0, 0.62);
}

.micro.warn {
  color: rgba(160, 90, 0, 0.9);
}

/* Preview */
.preview-wide {
  margin-top: 12px;
  padding: 14px;
}

.preview-wide-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.preview-wide-head h2 {
  margin: 0;
  font-size: 1.1rem;
}

.preview-wide-frame {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #fff;
}

.preview-wide-frame iframe {
  width: 100%;
  height: 75vh;
  min-height: 520px;
  border: 0;
}

@media (max-width: 520px) {
  .preview-wide-frame iframe {
    height: 70vh;
    min-height: 420px;
  }
}

/* Status pills */
.status {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.7);
  color: rgba(0, 0, 0, 0.65);
  font-size: 0.92rem;
}

.pill .dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.25);
}

.pill.ok {
  border-color: rgba(20, 160, 70, 0.25);
  background: rgba(20, 160, 70, 0.06);
  color: rgba(10, 120, 50, 0.95);
}

.pill.ok .dot {
  background: rgba(20, 160, 70, 0.85);
}

/* Optional sections */
.sections {
  margin-top: 14px;
  display: grid;
  gap: 12px;
}

.legal-card {
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.06);
  padding: 14px;
}

.legal-card h3 {
  margin: 0 0 8px;
  font-size: 1.05rem;
}

/* Weitere Dokumente */
.documents {
  margin-top: 14px;
}

.doc-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
}

.doc-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid rgba(0, 0, 0, 0.07);
}

.doc-item:first-child {
  border-top: 0;
}

.doc-info {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.doc-title {
  font-weight: 650;
}

.doc-meta {
  font-size: 0.88rem;
  color: rgba(0, 0, 0, 0.55);
}

.doc-desc {
  margin: 4px 0 0;
  color: rgba(0, 0, 0, 0.65);
  white-space: pre-line;
}

a.btn {
  display: inline-block;
  text-decoration: none;
  color: inherit;
  white-space: nowrap;
}

@media (max-width: 520px) {
  .doc-item {
    flex-direction: column;
    align-items: stretch;
  }
  a.btn {
    text-align: center;
  }
}

code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace;
  font-size: 0.92em;
}
</style>