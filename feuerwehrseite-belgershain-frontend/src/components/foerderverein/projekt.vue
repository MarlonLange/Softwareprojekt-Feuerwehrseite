<script setup>
import { strapi } from '@strapi/client'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const project = ref(null)
const loading = ref(true)

const strapiBase = computed(() => (import.meta.env.VITE_STRAPI_URL || '').replace(/\/$/, ''))

function mediaUrl(media) {
  if (!media) return null
  const source = media?.data ?? media
  const url = source?.url ?? source?.attributes?.url ?? null
  if (!url) return null
  return url.startsWith('http') ? url : `${strapiBase.value}${url}`
}

onMounted(async () => {
  try {
    const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug

    const res = await client.collection('projekts').find({
      populate: ['Bild'],
      sort: ['createdAt:desc'],
    })

    const found = (Array.isArray(res?.data) ? res.data : []).find((item) => {
      const current = item ?? item
      return (
        current?.Slug === slug ||
        current?.slug === slug ||
        String(item?.id) === String(slug)
      )
    })

    project.value = found ?? null
  } catch (error) {
    console.error('Fehler beim Laden des Projekts:', error)
    project.value = null
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="legal-wrapper">
    <div v-if="loading" class="legal-card">
      <p>Projekt wird geladen...</p>
    </div>

    <div v-else-if="!project" class="legal-card">
      <h1>Projekt nicht gefunden</h1>
      <p>Das ausgewählte Projekt konnte nicht geladen werden.</p>
      <router-link to="/foerderverein/aktuelle-projekte">Zurück zur Übersicht</router-link>
    </div>

    <article v-else class="project-detail">
      <router-link class="back-link" to="/foerderverein/aktuelle-projekte">← Zurück zur Übersicht</router-link>

      <div class="project-header">
        <div>
          <span class="project-status">{{ project.Status || 'Aktiv' }}</span>
          <h1>{{ project.Titel }}</h1>
        </div>
      </div>

      <img
        v-if="mediaUrl(project.Bild)"
        :src="mediaUrl(project.Bild)"
        :alt="project.Titel || 'Projektbild'"
        class="project-detail-image"
      />

      <p v-if="project.Kurzbeschreibung" class="project-intro">
        {{ project.Kurzbeschreibung }}
      </p>

      <div
        v-if="project.Artikel"
        class="project-article"
        v-html="project.Artikel"
      />
    </article>
  </div>
</template>

<style scoped>
@import '@/assets/legal.css';

.project-detail {
  max-width: 980px;
  margin: 0 auto;
}

.back-link {
  display: inline-block;
  margin-bottom: 1rem;
  color: #0f766e;
  font-weight: 600;
  text-decoration: none;
}

.project-header {
  margin-bottom: 1.5rem;
}

.project-header h1 {
  margin: 0.75rem 0 0;
  font-size: clamp(2rem, 5vw, 3rem);
}

.project-status {
  display: inline-block;
  background: #ecfeff;
  color: #115e59;
  border-radius: 999px;
  padding: 0.35rem 0.8rem;
  font-size: 0.75rem;
  font-weight: 700;
}

.project-detail-image {
  width: 100%;
  max-height: 440px;
  object-fit: cover;
  border-radius: 18px;
  margin: 1rem 0 1.6rem;
  background: #edf2f7;
}

.project-intro {
  font-size: 1.08rem;
  line-height: 1.7;
  margin-bottom: 1.5rem;
  color: #334155;
}

.project-article {
  line-height: 1.8;
  font-size: 1rem;
  color: #1f2937;
}

.project-article :deep(p),
.project-article :deep(li) {
  margin-bottom: 0.9rem;
}

.project-article :deep(img) {
  max-width: 100%;
  border-radius: 12px;
  margin: 1rem 0;
}
</style>