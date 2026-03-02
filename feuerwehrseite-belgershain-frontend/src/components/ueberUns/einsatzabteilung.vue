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
  const res = await client.single("ueber-uns-einsatzabteilung").find({
    populate: {
      Seitentitel: true,
      Textabschnitt: true,
      FahrzeugTabelle: { populate: { Zeilen: true } },
    },
  })

  entry.value = res.data
})
</script>

<template>
  <div class="legal-wrapper" v-if="data">
    <div class="legal-title">
      <h1>{{ data?.Seitentitel?.Titel }}</h1>
      <p v-if="data?.Seitentitel?.Text" class="preline">
        {{ data.Seitentitel.Text }}
      </p>

      <!-- normale Textabschnitte -->
      <div v-if="Array.isArray(data?.Textabschnitt) && data.Textabschnitt.length" class="sections">
        <div v-for="t in data.Textabschnitt" :key="t.id" class="legal-card">
          <h2 v-if="t?.Titel">{{ t.Titel }}</h2>
          <p v-if="t?.Text" class="preline">{{ t.Text }}</p>
        </div>
      </div>

      <!-- Spec-Tabelle -->
      <section v-if="data?.FahrzeugTabelle?.Zeilen?.length" class="spec legal-card">
        <div class="spec-head">
          <h2 class="spec-title">{{ data.FahrzeugTabelle.Titel }}</h2>
        </div>

        <div class="spec-table" role="table" aria-label="Fahrzeugdaten">
          <div
            v-for="(row, i) in data.FahrzeugTabelle.Zeilen"
            :key="row.id ?? i"
            class="spec-row"
            role="row"
          >
            <div class="spec-key" role="cell">{{ row.Label }}</div>
            <div class="spec-val preline" role="cell">{{ row.Wert }}</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
@import "@/assets/legal.css";
</style>