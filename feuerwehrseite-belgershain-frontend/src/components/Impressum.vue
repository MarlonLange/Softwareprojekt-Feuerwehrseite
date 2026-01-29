<script>
</script>

<script setup>
import { strapi } from '@strapi/client';
import { ref, onMounted } from "vue";

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
});

const impressum = ref(null);

onMounted(async () => {
  impressum.value = (await client.single('impressum').find()).data.Text;
});
</script>

<template>
  <div v-if="impressum">
    <p>{{ impressum }}</p>
  </div>
</template>


<!-- <template>
  <div class="legal-wrapper">
    <div class="legal-title">
      <h1>Impressum</h1>
      <p>Angaben gemäß § 5 TMG</p>
    </div>

    <div class="legal-card">
      <h2>Freiwillige Feuerwehr Belgershain</h2>
      <p>
        Oberdorf 18A<br />
        04683 Belgershain<br />
        Deutschland
      </p>
    </div>

    <div class="legal-card">
      <h2>Leitung</h2>
      <p class="legal-list">
        Stadtwehrleiter: Sven Weisbrich<br />
        Ortswehrleiter: Michael Freitag<br />
        Stellv. Ortswehrleiter: Philipp Geyer<br />
        Stellv. Ortswehrleiter: Marco Hanickel
      </p>
    </div>

    <div class="legal-card">
      <h2>Jugendfeuerwehr</h2>
      <p>
        Jugendwart: Torsten Lehmann<br />
        Stellv. Jugendwart: Adrian Wiesner
      </p>
    </div>

    <div class="legal-card">
      <h2>Kontakt</h2>
      <p>
        Telefon: 034347 / 81637<br />
        E-Mail: ffwbelgershain@web.de
      </p>
    </div>

    <div class="legal-card">
      <h2>Gründung</h2>
      <p>Gegründet im Jahr 1927</p>
    </div>
  </div>
</template> -->

<style scoped>
@import "@/assets/legal.css";
</style>
