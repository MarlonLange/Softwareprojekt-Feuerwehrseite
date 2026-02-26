<script setup>
import { strapi } from "@strapi/client"
import { ref, onMounted } from "vue"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const ueberUnsEinsatzabteilung = ref(null)

onMounted(async () => {
  const res = await client.single("ueber-uns-einsatzabteilung").find()
  console.log("Strapi response:", res)
  ueberUnsEinsatzabteilung.value = res.data
})
</script>

<template>
  <div class="legal-wrapper">
    <div v-if="ueberUnsEinsatzabteilung" class="legal-title">
      <h1>{{ ueberUnsEinsatzabteilung.Titel }}</h1>
      <p style="white-space: pre-line;">{{ ueberUnsEinsatzabteilung.Textabschnitt }}</p>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>