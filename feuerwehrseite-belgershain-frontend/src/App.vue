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
        mode="horizontal"
        text-color="white"
        active-text-color="black"
        background-color="red"
        persistent :false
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
        <el-menu-item index="/Einsatzabteilung/Satzung">Satzung</el-menu-item>
        <el-menu-item index="/Einsatzabteilung/Dienstplan">Dienstplan</el-menu-item>
        <el-menu-item index="/Einsatzabteilung/Kontakt">Kontakt</el-menu-item>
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
      <el-menu-item index="/Kalenderbereich/Kalender">Kalender</el-menu-item>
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
