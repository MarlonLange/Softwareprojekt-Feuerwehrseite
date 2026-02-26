<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue"
import { strapi } from "@strapi/client"
import "@/assets/start.css"

const STRAPI_ORIGIN = import.meta.env.VITE_STRAPI_URL
const STRAPI_TOKEN = import.meta.env.VITE_STRAPI_API_TOKEN

const client = strapi({
  baseURL: `${STRAPI_ORIGIN}/api`,
  auth: STRAPI_TOKEN,
})

const loading = ref(true)
const errorMessage = ref("")
const homepage = ref(null)

/** ---------- Response Normalisierung (Strapi v4/v5 unterschiedlich “flach”) ---------- */
function normalizeSingle(payload) {
  const d = payload?.data
  if (!d) return null
  return d?.attributes ? { id: d.id, ...d.attributes } : d
}

/** ---------- Media URL Resolver (relativ/absolut, data/attributes/array) ---------- */
function resolveMedia(media, fallbackAlt = "") {
  if (!media) return { src: "", alt: fallbackAlt }

  // Falls Media als Array kommt → erstes nehmen
  const m = Array.isArray(media) ? media[0] : media

  // Strapi v4: { data: { attributes: { url } } } oder { data: [{...}] }
  const data = m?.data
  const d0 = Array.isArray(data) ? data[0] : data
  const url =
    m?.url ||
    d0?.attributes?.url ||
    d0?.url ||
    ""

  const alt =
    m?.alternativeText ||
    d0?.attributes?.alternativeText ||
    fallbackAlt

  if (!url) return { src: "", alt }

  const isAbsolute = /^https?:\/\//i.test(url)
  return { src: isAbsolute ? url : `${STRAPI_ORIGIN}${url}`, alt }
}

/** ---------- Fetch ---------- */
async function fetchHomepage() {
  loading.value = true
  errorMessage.value = ""

  try {
    const res = await client.single("homepage").find({
      populate: {
        Sponsoren: { populate: ["Logo"] },
        Spender: true,
        donationQr: true,
      },
    })
    homepage.value = normalizeSingle(res)
  } catch (e) {
    console.error(e)
    errorMessage.value =
      "Die Startseite konnte nicht geladen werden. Bitte später erneut versuchen."
  } finally {
    loading.value = false
  }
}

/** ---------- Responsive (für Mobile-spezifische Defaults) ---------- */
const isMobile = ref(false)
let mql = null

function setupMediaQuery() {
  if (typeof window === "undefined" || !window.matchMedia) return
  mql = window.matchMedia("(max-width: 700px)")
  const update = () => (isMobile.value = !!mql.matches)
  update()
  mql.addEventListener?.("change", update)
}

/** ---------- Inhalte (mit Fallbacks) ---------- */
const supportTitle = computed(() => homepage.value?.supportTitle || "Sponsoren & Spenden")
const supportText = computed(() => homepage.value?.supportText || "")

const historyTitle = computed(() =>
  homepage.value?.historyTitle || homepage.value?.aboutUnsTitel || "Geschichte in Kürze"
)
const historyText = computed(() =>
  homepage.value?.historyText || homepage.value?.aboutUnsText || ""
)

const sponsors = computed(() => {
  const list = homepage.value?.Sponsoren
  if (!Array.isArray(list)) return []
  return list.filter((s) => s && (s.Name || s.Logo || s.url || s.description))
})

const donors = computed(() => {
  const list = homepage.value?.Spender
  if (!Array.isArray(list)) return []
  return list
    .map((d) => ({
      id: d?.id,
      Name: (d?.Name || "").trim(),
      Hinweis: (d?.Hinweis || "").trim(),
    }))
    .filter((d) => d.Name.length > 0)
})

const donationTitle = computed(() => homepage.value?.donationTitle || "Spenden")
const donationText = computed(() => homepage.value?.donationText || "")
const donationUrl = computed(() => homepage.value?.donationUrl || "")
const donationQr = computed(() => homepage.value?.donationQr || null)
const donationQrResolved = computed(() => resolveMedia(donationQr.value, "Spenden-QR-Code"))

/** ---------- Sponsoren-Carousel Steuerung (Autoplay bewusst kontrollierbar) ---------- */
const sponsorCarouselAutoplay = ref(false)

const sponsorCarouselInterval = computed(() => {
  const raw = homepage.value?.sponsorCarouselInterval
  const n = Number(raw)
  // sane defaults / guards
  if (!Number.isFinite(n)) return 6000
  return Math.min(20000, Math.max(2500, n))
})

const indicatorPosition = computed(() => (isMobile.value ? "none" : "outside"))
const carouselArrow = computed(() => (isMobile.value ? "never" : "hover"))

function toggleCarouselAutoplay() {
  sponsorCarouselAutoplay.value = !sponsorCarouselAutoplay.value
}

/** ---------- Countdown (läuft → heute → weg) ---------- */
const now = ref(new Date())
let tick = null

const eventDate = computed(() => {
  const raw = homepage.value?.jubilaeumTermin
  if (!raw) return null
  const d = new Date(raw)
  return Number.isNaN(d.getTime()) ? null : d
})

const eventDayStart = computed(() => {
  if (!eventDate.value) return null
  const d = new Date(eventDate.value)
  d.setHours(0, 0, 0, 0) // lokal
  return d
})

const nextDayStart = computed(() => {
  if (!eventDayStart.value) return null
  const d = new Date(eventDayStart.value)
  d.setDate(d.getDate() + 1) // lokal, robust über DST
  return d
})

const countdownMode = computed(() => {
  if (!eventDate.value || !nextDayStart.value) return "hidden"
  const t = now.value.getTime()

  if (t < eventDate.value.getTime()) return "running"
  if (t >= eventDate.value.getTime() && t < nextDayStart.value.getTime()) return "today"
  return "hidden"
})

const showCountdown = computed(() => countdownMode.value !== "hidden")

const timeLeft = computed(() => {
  if (countdownMode.value !== "running" || !eventDate.value) return null
  const diff = eventDate.value.getTime() - now.value.getTime()
  if (diff <= 0) return null

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / (24 * 3600))
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { days, hours, minutes, seconds }
})

const eventDateFormatted = computed(() => {
  if (!eventDate.value) return ""
  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(eventDate.value)
})

const countdownTodayText = computed(() =>
  homepage.value?.countdownTodayText ||
  "Heute feiern wir unser Jubiläum – schön, dass du da bist!"
)

function startTickerIfNeeded() {
  if (tick) window.clearInterval(tick)
  tick = null

  if (!eventDate.value) return

  // Wir ticken solange der Countdown sichtbar sein kann (running oder today).
  tick = window.setInterval(() => {
    now.value = new Date()
    if (countdownMode.value === "hidden") {
      window.clearInterval(tick)
      tick = null
    }
  }, 1000)
}

/** ---------- Donors: auf Mobile standardmäßig eingeklappt ---------- */
const donorsOpen = ref([])

onMounted(async () => {
  setupMediaQuery()
  await fetchHomepage()

  sponsorCarouselAutoplay.value = !!homepage.value?.sponsorCarouselAutoplay

  donorsOpen.value = isMobile.value ? [] : ["donors"]
  startTickerIfNeeded()
})

watch(
  () => homepage.value?.jubilaeumTermin,
  () => startTickerIfNeeded()
)

onUnmounted(() => {
  if (tick) window.clearInterval(tick)
  tick = null
  if (mql?.removeEventListener) {
    // optional cleanup, optional handler-Referenz wäre sauberer
  }
})
</script>

<template>
  <div class="start-page">
    <div v-if="errorMessage" class="start-error" role="alert">
      {{ errorMessage }}
    </div>

    <el-skeleton :loading="loading" animated>
      <template #template>
        <div class="start-skel">
          <div class="skel-hero"></div>
          <div class="skel-line"></div>
          <div class="skel-line short"></div>
          <div class="skel-grid">
            <div class="skel-card" />
            <div class="skel-card" />
            <div class="skel-card" />
          </div>
        </div>
      </template>

      <template #default>
        <section v-if="homepage" class="hero">
          <div class="hero-main">
            <div class="hero-kicker">Freiwillige Feuerwehr Belgershain</div>
            <h1 class="hero-title">{{ homepage.headline }}</h1>
            <p v-if="homepage.intro" class="hero-intro" style="white-space: pre-line;">
              {{ homepage.intro }}
            </p>

            <div class="hero-actions">
              <RouterLink class="hero-link" to="/einsatzabteilung/kontakt">
                <el-button type="danger" size="large" class="hero-btn">
                  Kontakt
                </el-button>
              </RouterLink>

              <RouterLink class="hero-link" to="/kalenderbereich/kalender">
                <el-button size="large" plain class="hero-btn">
                  Kalender
                </el-button>
              </RouterLink>

              <RouterLink class="hero-link" to="/foerderverein/satzung">
                <el-button size="large" text class="hero-btn hero-btn--text">
                  Mitglied werden / Unterstützen →
                </el-button>
              </RouterLink>
            </div>
          </div>

          <aside class="hero-highlights" aria-label="Highlights">
            <div class="highlight-card">
              <div class="h-title">Ehrenamt</div>
              <div class="h-text">Engagement für Sicherheit, Gemeinschaft und Hilfeleistung.</div>
            </div>
            <div class="highlight-card">
              <div class="h-title">Ausbildung</div>
              <div class="h-text">Regelmäßige Dienste, Übungen und Fortbildungen.</div>
            </div>
            <div class="highlight-card">
              <div class="h-title">Nachwuchs</div>
              <div class="h-text">Jugend & Förderung als Basis für die Zukunft.</div>
            </div>
          </aside>
        </section>

        <section v-if="homepage" class="section">
          <h2 class="section-title">{{ homepage.aboutTitle }}</h2>

          <div class="two-col">
            <p v-if="homepage.aboutText" class="section-text" style="white-space: pre-line;">
              {{ homepage.aboutText }}
            </p>
            <p v-if="homepage.aboutText_2" class="section-text" style="white-space: pre-line;">
              {{ homepage.aboutText_2 }}
            </p>
          </div>
        </section>

        <section v-if="showCountdown" class="section">
          <div class="countdown-card">
            <div class="countdown-head">
              <h2 class="section-title tight">{{ homepage.countdownTitle || "Countdown" }}</h2>
              <div class="countdown-date" :title="eventDateFormatted">
                {{ eventDateFormatted }}
              </div>
            </div>

            <p
              v-if="countdownMode === 'running' && homepage.countdownText"
              class="section-text"
              style="white-space: pre-line;"
            >
              {{ homepage.countdownText }}
            </p>

            <p v-if="countdownMode === 'today'" class="section-text" style="white-space: pre-line;">
              {{ countdownTodayText }}
            </p>

            <div v-if="countdownMode === 'running' && timeLeft" class="countdown-grid" aria-label="Countdown">
              <div class="countbox">
                <div class="countnum">{{ timeLeft.days }}</div>
                <div class="countlbl">Tage</div>
              </div>
              <div class="countbox">
                <div class="countnum">{{ timeLeft.hours }}</div>
                <div class="countlbl">Stunden</div>
              </div>
              <div class="countbox">
                <div class="countnum">{{ timeLeft.minutes }}</div>
                <div class="countlbl">Minuten</div>
              </div>
              <div class="countbox">
                <div class="countnum">{{ timeLeft.seconds }}</div>
                <div class="countlbl">Sekunden</div>
              </div>
            </div>

            <div v-else class="countdown-today-badge" aria-label="Jubiläum ist heute">
              🎉 Jubiläum ist heute!
            </div>
          </div>
        </section>

        <section v-if="historyText" class="section">
          <h2 class="section-title">{{ historyTitle }}</h2>
          <p class="section-text section-text--short" style="white-space: pre-line;">
            {{ historyText }}
          </p>
        </section>

        <section v-if="homepage && (sponsors.length || donors.length || donationQrResolved.src || donationText)" class="section">
          <h2 class="section-title">{{ supportTitle }}</h2>
          <p v-if="supportText" class="section-text" style="white-space: pre-line;">
            {{ supportText }}
          </p>

          <div class="support-grid">
            <div v-if="sponsors.length" class="support-card">
              <div class="support-card-head">
                <h3 class="support-card-title">Unsere Sponsoren</h3>

                <button
                  class="support-toggle"
                  type="button"
                  :aria-pressed="sponsorCarouselAutoplay ? 'true' : 'false'"
                  @click="toggleCarouselAutoplay"
                >
                  {{ sponsorCarouselAutoplay ? "Pause" : "Abspielen" }}
                </button>
              </div>

              <el-carousel
                class="sponsor-carousel"
                :autoplay="sponsorCarouselAutoplay"
                :interval="sponsorCarouselInterval"
                :indicator-position="indicatorPosition"
                :arrow="carouselArrow"
                :pause-on-hover="true"
                height="170px"
              >
                <el-carousel-item v-for="s in sponsors" :key="s.id || s.Name">
                  <component
                    :is="s.url ? 'a' : 'div'"
                    class="sponsor-slide"
                    :href="s.url || undefined"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div class="sponsor-logo">
                      <img
                        v-if="resolveMedia(s.Logo, s.Name).src"
                        :src="resolveMedia(s.Logo, s.Name).src"
                        :alt="resolveMedia(s.Logo, s.Name).alt"
                        loading="lazy"
                      />
                      <div v-else class="sponsor-logo-fallback" aria-hidden="true">
                        {{ (s.Name || "Sponsor").slice(0, 2).toUpperCase() }}
                      </div>
                    </div>

                    <div class="sponsor-info">
                      <div class="sponsor-name">{{ s.Name || "Sponsor" }}</div>
                      <div v-if="s.description" class="sponsor-desc">{{ s.description }}</div>
                    </div>
                  </component>
                </el-carousel-item>
              </el-carousel>
            </div>

            <div v-if="donationQrResolved.src || donationText || donationUrl" class="support-card">
              <h3 class="support-card-title">{{ donationTitle }}</h3>
              <p v-if="donationText" class="section-text" style="white-space: pre-line;">
                {{ donationText }}
              </p>

              <div class="donation-grid">
                <div v-if="donationQrResolved.src" class="donation-qr">
                  <el-image
                    :src="donationQrResolved.src"
                    :alt="donationQrResolved.alt"
                    fit="contain"
                    :preview-src-list="[donationQrResolved.src]"
                  />
                  <div class="donation-qr-hint">QR-Code antippen zum Vergrößern</div>
                </div>

                <div class="donation-actions">
                  <a
                    v-if="donationUrl"
                    class="donation-btn"
                    :href="donationUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Online spenden
                  </a>
                  <div v-else class="donation-note">
                    Wenn du einen Spendenlink hinterlegst, erscheint hier ein Button.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="donors.length" class="donors">
            <el-collapse v-model="donorsOpen" class="donors-collapse">
              <el-collapse-item name="donors">
                <template #title>
                  <span class="donors-title">
                    Alle Spender <span class="donors-count">({{ donors.length }})</span>
                  </span>
                </template>

                <div class="donor-tags" role="list">
                  <el-tag
                    v-for="d in donors"
                    :key="d.id || d.Name"
                    class="donor-tag"
                    type="info"
                  >
                    {{ d.Name }}<span v-if="d.Hinweis"> · {{ d.Hinweis }}</span>
                  </el-tag>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </section>
      </template>
    </el-skeleton>
  </div>
</template>
