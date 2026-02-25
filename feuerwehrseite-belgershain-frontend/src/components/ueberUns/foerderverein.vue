<script setup>
import { strapi } from "@strapi/client"
import { ref, onMounted } from "vue"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const ueberUnsFoerderverein = ref(null)

onMounted(async () => {
  const res = await client.single("ueber-uns-foerderverein").find()
  console.log("Foerderverein response:", res)
  ueberUnsFoerderverein.value = res.data
})
</script>

<template>
  <div class="legal-wrapper">
    <div v-if="ueberUnsFoerderverein" class="legal-title">
      <h1>{{ ueberUnsFoerderverein.Titel }}</h1>
      <p style="white-space: pre-line;">{{ ueberUnsFoerderverein.Textabschnitt }}</p>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>