<template>
  <section class="page">
    <header class="hero">
      <h1>Kontakt</h1>
      <p v-if="contact.title" class="subtitle">{{ contact.title }}</p>
    </header>

    <div class="grid">
      <!-- LEFT: Kontakt -->
      <article class="card">
        <h2>Erreichbarkeit</h2>

        <div class="info">
          <div class="row" v-if="contact.phone">
            <span class="label">Telefon</span>
            <a class="value" :href="`tel:${telHref}`">{{ contact.phone }}</a>
          </div>

          <div class="row" v-if="contact.email">
            <span class="label">E-Mail</span>
            <a class="value" :href="`mailto:${contact.email}`">{{ contact.email }}</a>
          </div>

          <div class="row" v-if="contact.openingHours">
            <span class="label">Öffnungszeiten</span>
            <span class="value">{{ contact.openingHours }}</span>
          </div>
        </div>

        <div class="row" v-if="contact.address">
          <span class="label">Adresse</span>
          <address v-html="addressHtml"></address>
        </div>

        <div v-if="contact.contactPersons.length" class="persons">
          <h3>Ansprechpartner</h3>
          <ul class="person-list">
            <li v-for="p in contact.contactPersons" :key="p.name">
              <span class="person-name">{{ p.name }}</span>
              <span class="person-role" v-if="p.role">{{ p.role }}</span>
            </li>
          </ul>
        </div>

        <ul v-if="contact.socialLinks.length" class="social-links">
          <li v-for="s in contact.socialLinks" :key="s.platform + s.url">
            <a :href="s.url" target="_blank" rel="noopener" class="social-chip">
              <img
                class="social-icon"
                :src="platformIcon(s.platform)"
                :alt="`${s.platform} Logo`"
                width="20"
                height="20"
                loading="lazy"
              />
              {{ s.platform }}
            </a>
          </li>
        </ul>
      </article>

      <!-- RIGHT: Map + Note -->
      <aside class="card">
        <h2>Standort</h2>

        <div v-if="contact.mapEmbed" class="map" v-html="safeMapEmbed"></div>
        <p v-else class="muted">Karte ist derzeit nicht hinterlegt.</p>

        <div v-if="contact.note" class="note" v-html="contact.note"></div>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { strapi } from "@strapi/client"
import { computed, ref, onMounted } from "vue"
import facebookIcon from "@/components/icons/facebook.svg"
import instagramIcon from "@/components/icons/instagram.svg"

const client = strapi({
  baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
  auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
})

const contact = ref({
  title: "",
  phone: "",
  email: "",
  address: "",
  openingHours: "",
  mapEmbed: "",
  note: "",
  contactPersons: [],
  socialLinks: [],
})

function pick(obj, keys) {
  if (!obj) return ""
  for (const k of keys) {
    const v = obj[k]
    if (v !== undefined && v !== null && v !== "") return v
  }
  return ""
}

const telHref = computed(() =>
  String(contact.value.phone || "")
    .replace(/\s+/g, "")
    .replace(/\//g, "")
)

const addressHtml = computed(() =>
  String(contact.value.address || "").trim().replace(/\n/g, "<br>")
)

const safeMapEmbed = computed(() => {
  const html = String(contact.value.mapEmbed || "")
  if (!html) return ""
  return html
    .replace(/width="[^"]*"/g, 'width="100%"')
    .replace(/height="[^"]*"/g, 'height="360"')
})

function iconSrc(platform) {
  const key = String(platform || "").toLowerCase()
  return `/icons/${key}.svg`
}

function onIconError(e) {
  e.target.style.display = "none"
}

function platformIcon(platform) {
  const p = String(platform || "").toLowerCase()
  if (p.includes("facebook")) return facebookIcon
  if (p.includes("instagram")) return instagramIcon
  return ""
}

onMounted(async () => {
  try {
    const res = await client.single("kontakt").find({ populate: "*" })
    const a = res?.data?.attributes ?? res?.data
    if (!a) return

    const persons = a.Kontaktpersonen ?? a.contactPersons ?? a.kontaktpersonen
    const links = a.socialLinks ?? a.SocialLinks ?? a.social_links

    contact.value = {
      title: pick(a, ["Titel", "Name", "title", "name", "titel"]),
      phone: pick(a, ["Telefon", "phone", "telefon"]),
      email: pick(a, ["E_Mail", "email", "e_mail", "E-Mail"]),
      address: pick(a, ["Adresse", "address", "adresse"]),
      openingHours: pick(a, ["Oeffnungszeiten", "oeffnungszeiten", "openingHours", "Öffnungszeiten"]),
      mapEmbed: pick(a, ["mapEmbed", "MapEmbed", "map_embed"]),
      note: pick(a, ["note", "notiz", "Note"]),
      contactPersons: Array.isArray(persons)
        ? persons
            .map(p => ({
              name: pick(p, ["Name", "name"]),
              role: pick(p, ["role", "Rolle", "rolle"]),
            }))
            .filter(p => p.name)
        : [],
      socialLinks: Array.isArray(links)
        ? links
            .map(s => ({
              platform: pick(s, ["platform", "Platform", "plattform"]),
              url: pick(s, ["url", "URL", "link"]),
            }))
            .filter(s => s.platform && s.url)
        : [],
    }
  } catch (e) {
    console.error("Kontakt laden fehlgeschlagen:", e)
  }
})
</script>

<style src="@/assets/kontakt.css"></style>
