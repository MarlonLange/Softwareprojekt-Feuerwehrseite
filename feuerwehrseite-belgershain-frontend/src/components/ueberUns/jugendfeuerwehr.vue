<script setup>
import { strapi } from "@strapi/client"
import { ref, onMounted } from "vue"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const ueberUnsJugendfeuerwehr = ref(null)

onMounted(async () => {
  const res = await client.single("ueber-uns-jugendfeuerwehr").find()
  console.log("Jugendfeuerwehr response:", res)
  ueberUnsJugendfeuerwehr.value = res.data
})
</script>

<template>
  <div class="legal-wrapper">
    <div v-if="ueberUnsJugendfeuerwehr" class="legal-title">
      <h1>{{ ueberUnsJugendfeuerwehr.Titel }}</h1>
      <p style="white-space: pre-line;">{{ ueberUnsJugendfeuerwehr.Textabschnitt }}</p>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>