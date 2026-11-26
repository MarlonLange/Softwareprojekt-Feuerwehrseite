<script setup>
import { strapi } from '@strapi/client'
import { computed, onMounted, ref } from 'vue'

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const projects = ref([])
const loading = ref(true)

const strapiBase = computed(() => {
  return (import.meta.env.VITE_STRAPI_URL || '').replace(/\/$/, '')
})

function mediaUrl(media) {
  if (!media) return null
  const source = media?.data ?? media
  const url = source?.url ?? source?.attributes?.url ?? null

  if (!url) return null
  return url.startsWith('http') ? url : `${strapiBase.value}${url}`
}

onMounted(async () => {
  try {
    const res = await client.collection('projekts').find({
      populate: ['Bild'],
      sort: ['createdAt:desc'],
    })

    projects.value = Array.isArray(res?.data) ? res.data : []
  } catch (error) {
    console.error('Fehler beim Laden der Projekte:', error)
    projects.value = []
  } finally {
    loading.value = false
  }
  console.log('Projekte geladen:', projects.value)
})
</script>

<template>
  <div class="legal-wrapper">
    <div class="legal-title">
      <h1>Aktuelle Projekte</h1>
      <p>Hier finden Sie eine Übersicht der aktuellen Projekte des Fördervereins.</p>
    </div>

    <div v-if="loading" class="legal-card">
      <p>Projekte werden geladen...</p>
    </div>

    <div v-else-if="projects.length === 0" class="legal-card">
      <p>Zurzeit sind keine Projekte hinterlegt.</p>
    </div>

    <div v-else class="project-grid">
      <router-link
        v-for="project in projects"
        :key="project.id"
        :to="`/foerderverein/projekt/${project.Slug || project.slug || project.id}`"
        class="project-card"
      >
        <img
          v-if="mediaUrl(project.Bild)"
          :src="mediaUrl(project.Bild)"
          :alt="project.Titel || 'Projektbild'"
          class="project-image"
        />
        <div class="project-card-body">
          <span class="project-status">{{ project.Status || 'Aktiv' }}</span>
          <h2>{{ project.Titel }}</h2>
          <p>{{ project.Kurzbeschreibung }}</p>
        </div>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.project-card {
  display: block;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
  color: inherit;
  text-decoration: none;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.project-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
}

.project-image {
  width: 100%;
  height: 220px;
  object-fit: cover;
  display: block;
  background: #edf2f7;
}

.project-card-body {
  padding: 1rem 1.1rem 1.3rem;
}

.project-status {
  display: inline-block;
  background: #e0f2fe;
  color: #075985;
  border-radius: 999px;
  padding: 0.3rem 0.7rem;
  font-size: 0.75rem;
  font-weight: 700;
  margin-bottom: 0.7rem;
}

.project-card h2 {
  margin: 0 0 0.6rem;
  font-size: 1.3rem;
}

.project-card p {
  margin: 0;
  color: #475569;
  line-height: 1.6;
}
</style>