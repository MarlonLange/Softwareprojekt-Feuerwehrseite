<script>
</script>

<script setup>
// TODO: TypeScript-Datentypen benutzen
import { strapi } from '@strapi/client';
import { ref, onMounted } from "vue";

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
});

const impressum = ref(null);

onMounted(async () => {
  impressum.value = (await client.single('impressum').find({
     populate: ["Seitentitel", "Textabschnitt"]
  })).data;
});
</script>

<template>
  <div class="legal-wrapper">
    <div v-if="impressum" class="legal-title">
      <h1>{{ impressum.Seitentitel.Titel }}</h1>
      <p>{{ impressum.Seitentitel.Text }}</p>
    </div>
    <div v-if="impressum" v-for="textabschnitt in impressum.Textabschnitt" :key="textabschnitt.id">
      <div class="legal-card">
        <h2>{{ textabschnitt.Titel }}</h2>
        <p style="white-space: pre-line;">{{ textabschnitt.Text }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>
