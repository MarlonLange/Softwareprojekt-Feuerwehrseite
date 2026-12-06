<script setup>
import { computed, nextTick, ref } from "vue"
import { useRoute } from "vue-router"
import AppFooter from "@/appFooter.vue"

const route = useRoute()
// Detailseiten (z. B. ein einzelner Einsatz) markieren ihren übergeordneten Menüpunkt
const MENUE_MIT_DETAILSEITEN = ["/einsatzabteilung/einsatzchronik", "/foerderverein/unsere-projekte"]
const activeIndex = computed(
  () => MENUE_MIT_DETAILSEITEN.find((pfad) => route.path.startsWith(`${pfad}/`)) ?? route.path
)

const mobileNavOpen = ref(false)
const menuButtonRef = ref(null)
const firstMobileLinkRef = ref(null)

async function openMobileNav() {
  mobileNavOpen.value = true
  await nextTick()
  firstMobileLinkRef.value?.focus?.()
}

function closeMobileNav() {
  mobileNavOpen.value = false
}

function onDrawerClosed() {
  menuButtonRef.value?.focus?.()
}
</script>

<template>
  <div class="common-layout">
    <el-container>
      <el-header id="header" class="app-header">
        <!-- Mobile Topbar -->
        <div class="mobile-topbar">
          <router-link to="/" class="brand" aria-label="Zur Startseite" @click="closeMobileNav">
            <img
              class="brand-logo"
              style="width: 34px;"
              src="../src/components/icons/logo_FW-belgershain-vektor.svg"
              alt="FFW Wappen"
            />
          </router-link>

          <div class="mobile-actions">
            <router-link
              to="/kalenderbereich/kalender"
              class="icon-btn"
              aria-label="Kalender"
              @click="closeMobileNav"
            >
              <svg
                class="menu-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M7 4v2M17 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <path
                  d="M6.5 6h11A3.5 3.5 0 0 1 21 9.5v9A3.5 3.5 0 0 1 17.5 22h-11A3.5 3.5 0 0 1 3 18.5v-9A3.5 3.5 0 0 1 6.5 6Z"
                  stroke="currentColor" stroke-width="2" stroke-linejoin="round"
                />
                <path d="M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.9" />
                <path
                  d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01"
                  stroke="currentColor" stroke-width="3" stroke-linecap="round"
                />
              </svg>
            </router-link>

            <button
              ref="menuButtonRef"
              class="menu-btn"
              type="button"
              aria-label="Menü öffnen"
              :aria-expanded="mobileNavOpen ? 'true' : 'false'"
              @click="openMobileNav"
            >
              <svg class="menu-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <span class="menu-btn-text">Menü</span>
            </button>
          </div>
        </div>

        <el-menu
          :router="true"
          :default-active="activeIndex"
          :ellipsis="false"
          mode="horizontal"
          menu-trigger="hover"
          :persistent="false"
          class="top-menu desktop-menu"
        >
          <el-menu-item index="/">
            <img
              style="width: 40px;"
              src="../src/components/icons/logo_FW-belgershain-vektor.svg"
              alt="FFW Wappen"
            />
          </el-menu-item>

          <el-sub-menu index="1">
            <template #title>Einsatzabteilung</template>
            <el-menu-item index="/einsatzabteilung/dienstplan">Dienstplan</el-menu-item>
            <el-menu-item index="/einsatzabteilung/einsatzchronik">Einsatzchronik</el-menu-item>
            <el-menu-item index="1-5" disabled>Aktuelles</el-menu-item>
            <el-menu-item index="/ueberUns/einsatzabteilung">Über uns</el-menu-item> 
          </el-sub-menu>

          <el-sub-menu index="2">
            <template #title>Jugendfeuerwehr</template>
            <el-menu-item index="/jugendfeuerwehr/dienstplan">Dienstplan</el-menu-item>
            <el-menu-item index="2-3" disabled>Aktuelles</el-menu-item>
            <el-menu-item index="/ueberUns/jugendfeuerwehr">Über uns</el-menu-item> 
          </el-sub-menu>

          <el-sub-menu index="3">
            <template #title>Förderverein</template>
            <el-menu-item index="/foerderverein/satzung">Satzung und Dokumente</el-menu-item>
            <el-menu-item index="/foerderverein/unsere-projekte">Unsere Projekte</el-menu-item>
            <el-menu-item index="/foerderverein/veranstaltungen">Veranstaltungen</el-menu-item>
            <el-menu-item index="/ueberUns/foerderverein">Über uns</el-menu-item> 
          </el-sub-menu>

          <el-menu-item index="/historie">Historie</el-menu-item>
          <el-menu-item index="/kontakt">Kontakt</el-menu-item>

          <el-menu-item index="/kalenderbereich/kalender" class="calendar-item" aria-label="Kalender">
            <svg
              class="menu-icon"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path d="M7 4v2M17 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              <path
                d="M6.5 6h11A3.5 3.5 0 0 1 21 9.5v9A3.5 3.5 0 0 1 17.5 22h-11A3.5 3.5 0 0 1 3 18.5v-9A3.5 3.5 0 0 1 6.5 6Z"
                stroke="currentColor" stroke-width="2" stroke-linejoin="round"
              />
              <path d="M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.9" />
              <path
                d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01"
                stroke="currentColor" stroke-width="3" stroke-linecap="round"
              />
            </svg>
          </el-menu-item>
        </el-menu>

        <!-- Mobile Drawer -->
        <el-drawer
          v-model="mobileNavOpen"
          direction="rtl"
          size="88%"
          :with-header="false"
          title="Hauptmenü"
          @closed="onDrawerClosed"
        >
          <div class="drawer-head">
            <div class="drawer-title">Menü</div>
            <button class="close-btn" type="button" aria-label="Menü schließen" @click="closeMobileNav">
              <svg class="close-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <nav class="drawer-nav" aria-label="Hauptnavigation">
            <router-link
              ref="firstMobileLinkRef"
              to="/"
              class="drawer-link drawer-link--top"
              @click="closeMobileNav"
            >
              Home
            </router-link>

            <el-collapse accordion class="drawer-collapse">
              <el-collapse-item title="Einsatzabteilung" name="einsatz">
                <router-link to="/einsatzabteilung/dienstplan" class="drawer-link" @click="closeMobileNav">
                  Dienstplan
                </router-link>
                <router-link to="/einsatzabteilung/einsatzchronik" class="drawer-link" @click="closeMobileNav">
                  Einsatzchronik
                </router-link>
                <span class="drawer-link is-disabled" aria-disabled="true">Aktuelles <em class="soon">bald</em></span>
                <router-link to="/ueberUns/einsatzabteilung" class="drawer-link" @click="closeMobileNav">
                  Über uns
                </router-link>
              </el-collapse-item>

              <el-collapse-item title="Jugendfeuerwehr" name="jugend">
                <router-link to="/jugendfeuerwehr/dienstplan" class="drawer-link" @click="closeMobileNav">
                  Dienstplan
                </router-link>
                <span class="drawer-link is-disabled" aria-disabled="true">Aktuelles <em class="soon">bald</em></span>
                <router-link to="/ueberUns/jugendfeuerwehr" class="drawer-link" @click="closeMobileNav">
                  Über uns
                </router-link>
              </el-collapse-item>

              <el-collapse-item title="Förderverein" name="foerder">
                <router-link to="/foerderverein/satzung" class="drawer-link" @click="closeMobileNav">
                  Satzung und Dokumente
                </router-link>
                <router-link to="/foerderverein/unsere-projekte" class="drawer-link" @click="closeMobileNav">
                  Unsere Projekte
                </router-link>
                <router-link to="/foerderverein/veranstaltungen" class="drawer-link" @click="closeMobileNav">
                  Veranstaltungen
                </router-link>
                <router-link to="/ueberUns/foerderverein" class="drawer-link" @click="closeMobileNav">
                  Über uns
                </router-link>
              </el-collapse-item>
            </el-collapse>

            <router-link to="/historie" class="drawer-link" @click="closeMobileNav">
                  Historie
            </router-link>

            <router-link to="/kontakt" class="drawer-link" @click="closeMobileNav">
                  Kontakt
            </router-link>
          </nav>
        </el-drawer>
      </el-header>

      <el-main>
        <el-card id="card">
          <router-view />
        </el-card>
      </el-main>

      <el-footer>
        <AppFooter />
      </el-footer>
    </el-container>
  </div>
</template>
