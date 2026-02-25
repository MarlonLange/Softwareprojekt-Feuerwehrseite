<template>
  <footer class="app-footer">
    <div class="footer-top">
      <div class="footer-left">
        <h4>Freiwillige Feuerwehr Belgershain</h4>
        <p>Engagiert. Ehrenamtlich. Seit 1927.</p>
      </div>

      <div class="footer-links">
        <RouterLink to="/impressum">Impressum</RouterLink>
        <RouterLink to="/datenschutzerklaerung">Datenschutz</RouterLink>
      </div>

      <div class="footer-social">
        <a
          href="https://www.instagram.com/feuerwehr_belgershain/"
          target="_blank"
          aria-label="Instagram"
        >
          <img
            src="@/components/icons/instagram-brands.svg"
            alt="Instagram"
            width="28"
          />
        </a>

        <a
            href="https://www.facebook.com/pages/Feuerwehr%20Belgershain/136902116967799/"
            target="_black"
            aria-label="Facebook"
        >
            <img
                src="@/components/icons/facebook-brands.svg"
                alt="Facebook"
                width="28"
            />
        </a>
      </div>
    </div>

    <div class="footer-bottom">
      © {{ new Date().getFullYear() }} Freiwillige Feuerwehr Belgershain
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  color: #e0e0e0;
  padding: 2rem 1.5rem 1rem;
  font-size: 0.9rem;
  background-color: #111;
}

.footer-top {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  justify-content: space-between;
  align-items: center;
}

.footer-left h4 {
  margin: 0;
  color: #ffffff;
}

.footer-left p {
  margin: 0.3rem 0 0;
  color: #b5b5b5;
}

.footer-links {
  display: flex;
  gap: 1rem;
}

.footer-links a {
  color: #e0e0e0;
  text-decoration: none;
}

.footer-links a:hover {
  color: #b00000;
}

.footer-social {
  filter: invert(1);
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-bottom {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #333;
  text-align: center;
  color: #999;
  font-size: 0.8rem;
}
</style>
