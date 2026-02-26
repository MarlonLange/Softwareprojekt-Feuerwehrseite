<script setup>
import { strapi } from "@strapi/client"
import { ref, onMounted, computed } from "vue"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const entry = ref(null)
const data = computed(() => entry.value?.attributes ?? entry.value ?? null)

onMounted(async () => {
  const res = await client.single("ueber-uns-foerderverein").find({
    populate: {
      Textabschnitt: true,
      Seitentitel: true,
    },
  })
  console.log("Foerderverein response:", res)
  entry.value = res.data
})
</script>

<template>
  <div class="legal-wrapper" v-if="data">
    <div class="legal-title">
      <h1>{{ data?.Titel ?? data?.Seitentitel?.Titel }}</h1>

      <p v-if="typeof data?.Textabschnitt === 'string'" style="white-space: pre-line;">
        {{ data.Textabschnitt }}
      </p>

      <div v-else-if="Array.isArray(data?.Textabschnitt) && data.Textabschnitt.length" class="sections">
        <div v-for="t in data.Textabschnitt" :key="t.id" class="legal-card">
          <h2 v-if="t?.Titel">{{ t.Titel }}</h2>
          <p v-if="t?.Text" style="white-space: pre-line;">{{ t.Text }}</p>
        </div>
      </div>

      <p v-else-if="data?.Text" style="white-space: pre-line;">
        {{ data.Text }}
      </p>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>