<script setup>
// TODO: TypeScript-Datentypen benutzen
import { strapi } from '@strapi/client';
import { ref, onMounted } from "vue";

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
});

const datenschutzerklaerung = ref(null);

onMounted(async () => {
  datenschutzerklaerung.value = (await client.single('datenschutzerklaerung').find({
     populate: ["Seitentitel", "Textabschnitt"]
  })).data;
});
</script>

<template>
  <div class="legal-wrapper">
    <div v-if="datenschutzerklaerung" class="legal-title">
      <h1>{{ datenschutzerklaerung.Seitentitel?.[0]?.Titel }}</h1>
      <p>{{ datenschutzerklaerung.Seitentitel?.[0]?.Text }}</p>
    </div>
    <div v-if="datenschutzerklaerung" v-for="textabschnitt in datenschutzerklaerung.Textabschnitt" :key="textabschnitt.id">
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
