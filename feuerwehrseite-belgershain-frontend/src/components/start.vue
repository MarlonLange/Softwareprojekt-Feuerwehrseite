<template>
  <h3>Willkommen zur Seite der Feuerwehr Belgershain</h3>
  <p>Hier können sie sich über die Feuerwehr Belgershain informieren, sowie über den Verein
     zur Förderung der Freiwilligen Feuerwehr.</p>
  <h3>Unsere Sponsoren und Unterstützer</h3>
  <el-carousel 
  indicator-position="none"
  style="height: 150px;">
     <el-carousel-item class="height">
      <img src="./icons/facebook-brands.svg" alt="a" class="carousel-item height">
     </el-carousel-item>
     <el-carousel-item class="height">
      <img src="./icons/instagram-brands.svg" alt="a" class="carousel-item height">
     </el-carousel-item>
     <el-carousel-item class="height"> 
      <img src="./icons/FFW_Wappen.png" alt="a" class="carousel-item height">
     </el-carousel-item>
  </el-carousel>
</template>

<style>
.carousel-item{
  display: flex;
  align-items: center;
  justify-self: center;
}
.height{
  height: 100px;
}
</style>