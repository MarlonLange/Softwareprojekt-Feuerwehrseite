<script setup>
import AppFooter from "@/AppFooter.vue"
const props = defineProps({
})
</script>

<template>
  <div class="common-layout">
    <el-container>
      <el-header id="header">
        <el-menu
        router :true
        :ellipsis="false"
        mode="horizontal"
        text-color="white"
        active-text-color="black"
        background-color="red"
        persistent :false
        class="top-menu"
        >
          <el-menu-item index="/">
            <img
              style="width: 130px;"
              src="../src/components/icons/FFW_Wappen.png"
              alt="FFW Wappen">
          </el-menu-item>
      <el-sub-menu 
      index="1"
      active-text-color="white">
        <template #title>Einsatzabteilung</template>
        <el-menu-item index="/einsatzabteilung/satzung">Satzung</el-menu-item>
        <el-menu-item index="/einsatzabteilung/dienstplan">Dienstplan</el-menu-item>
        <el-menu-item index="/einsatzabteilung/kontakt">Kontakt</el-menu-item>
        <el-menu-item index="1-4">Einsatzchronik</el-menu-item>
        <el-menu-item index="1-5">Aktuelles</el-menu-item>
      </el-sub-menu>
      <el-sub-menu 
      index="2"
      active-text-color="white">
        <template #title>Jugendfeuerwehr</template>
        <el-menu-item index="2-1">Dienstplan</el-menu-item>
        <el-menu-item index="2-2">Kontakt</el-menu-item>
        <el-menu-item index="2-3">Aktuelles</el-menu-item>
      </el-sub-menu>
      <el-sub-menu 
      index="3"
      active-text-color="white">
        <template #title>Förderverein</template>
        <el-menu-item index="3-1">Satzung mit Antrag</el-menu-item>
        <el-menu-item index="3-2">Aktuelle Projekte</el-menu-item>
        <el-menu-item index="3-3">Veranstaltungen</el-menu-item>
      </el-sub-menu>
      <el-menu-item index="4">Technik</el-menu-item>
      <el-menu-item index="/kalenderbereich/kalender" class="calendar-item" aria-label="Kalender">
        <svg
          class="menu-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          aria-label="Kalender"
        >
          <path d="M7 4v2M17 4v2"
            stroke="currentColor" stroke-width="2" stroke-linecap="round"
          />
          <path
            d="M6.5 6h11A3.5 3.5 0 0 1 21 9.5v9A3.5 3.5 0 0 1 17.5 22h-11A3.5 3.5 0 0 1 3 18.5v-9A3.5 3.5 0 0 1 6.5 6Z"
            stroke="currentColor" stroke-width="2" stroke-linejoin="round"
          />
          <path d="M3 10h18"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.9"
          />
          <path
            d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01"
            stroke="currentColor" stroke-width="3" stroke-linecap="round"
          />
        </svg>
      </el-menu-item>
    </el-menu>
      </el-header>
      <el-main>
        <el-card id="card">
          <router-view>
         </router-view>
        </el-card>
        </el-main>

         <!-- 
        <el-footer id="footer">
          <div style="display: flex;flex-direction: row;justify-content: space-between;margin-bottom: 5px;">
             <span>Weiteres von uns:</span>
             <RouterLink to="/Impressum">Impressum</RouterLink>
             <RouterLink to="/Datenschutzerklärung">Datenschutzerklärung</RouterLink>
          </div>
          <a href="https://www.instagram.com/feuerwehr_belgershain/" target="_blank">
            <img src="./components/icons/instagram-brands.svg" alt="" width="50">
          </img></a>
        </el-footer>      -->

        <el-footer>
          <AppFooter />
        </el-footer>

    </el-container>
  </div>
</template>
