<script setup>
import { strapi } from "@strapi/client"
import { computed, ref, onMounted } from "vue"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const history = ref(null)

const strapiBase = computed(() =>
  (import.meta.env.VITE_STRAPI_URL || "").replace(/\/$/, "")
)

function mediaUrl(media) {
  if (!media) return null

  // Unterstützt unterschiedliche Formate (single + multiple, data/attributes)
  const m = Array.isArray(media?.data) ? media.data[0] : (media?.data ?? media)
  const url = m?.url ?? m?.attributes?.url ?? null

  if (!url) return null
  return url.startsWith("http") ? url : `${strapiBase.value}${url}`
}

const bild1Url = computed(() => mediaUrl(history.value?.Bild1))
const bild2Url = computed(() => mediaUrl(history.value?.Bild2))

// ✅ NEU: Wiederholbare Komponente "Textabschnitte" -> Feld "nur_Textabschnitte"
const abschnitte = computed(() => {
  const items = history.value?.Textabschnitte

  if (!Array.isArray(items)) return []

  return items
    .map((item) => item?.nur_Textabschnitte)
    .filter(Boolean)
})

onMounted(async () => {
  const res = await client.single("historie").find({
    // ✅ NEU: Komponente + Bilder populaten
    populate: ["Bild1", "Bild2", "Textabschnitte"],
  })

  console.log("Historie:", res.data)
  console.log("Bild1:", res.data?.Bild1)
  console.log("Bild2:", res.data?.Bild2)
  console.log("Textabschnitte:", res.data?.Textabschnitte)

  history.value = res.data
})
</script>

<template>
  <div v-if="history" class="legal-wrapper">
    <div class="legal-title">
      <h1>{{ history.Titel }}</h1>
    </div>

    <div class="legal-card">
      <!-- Bilder -->
      <div v-if="bild1Url || bild2Url" class="history-images">
        <img v-if="bild1Url" :src="bild1Url" alt="Historisches Bild 1" />
        <img v-if="bild2Url" :src="bild2Url" alt="Historisches Bild 2" />
      </div>

      <!-- Textabschnitte -->
      <div
        v-for="(text, index) in abschnitte"
        :key="index"
        class="history-section"
      >
        <p style="white-space: pre-line;">
          {{ text }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>