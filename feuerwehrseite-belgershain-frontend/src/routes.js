import start from './components/start.vue'
import login from './components/login.vue'
import dienstplan from './components/einsatzabteilung/dienstplan.vue'
import dienstplanJugend from './components/jugendfeuerwehr/dienstplan.vue'
import einsatzchronik from './components/einsatzabteilung/einsatzchronik.vue'
import einsatz from './components/einsatzabteilung/einsatz.vue'
import kontakt from './components/kontakt.vue'
import impressum from './components/impressum.vue'
import datenschutzerklaerung from './components/datenschutzerklaerung.vue'
import kalender from './components/kalenderbereich/kalender.vue'
import satzung_foerderverein from './components/foerderverein/satzung.vue'
import ueberUnsein from './components/ueberUns/einsatzabteilung.vue'
import ueberUnsjug from './components/ueberUns/jugendfeuerwehr.vue'
import ueberUnsfoe from './components/ueberUns/foerderverein.vue'
import historie from './components/historie.vue';
import projektübersicht from './components/foerderverein/projektübersicht.vue'
import projekt from './components/foerderverein/projekt.vue'
import veranstaltungen_foerderverein from './components/foerderverein/veranstaltungen.vue'

export default [
  { path: '/', component: start},
  { path: '/login', component: login },
  { path: '/einsatzabteilung/dienstplan', component: dienstplan },
  { path: '/einsatzabteilung/einsatzchronik', component: einsatzchronik },
  { path: '/einsatzabteilung/einsatzchronik/:slug', component: einsatz },
  { path: '/jugendfeuerwehr/dienstplan', component: dienstplanJugend },
  { path: '/kontakt', component: kontakt },
  { path: '/impressum', component: impressum },
  { path: '/datenschutzerklaerung', component: datenschutzerklaerung },
  { path: '/kalenderbereich/kalender', component: kalender },
  { path: '/foerderverein/satzung', component: satzung_foerderverein},
  { path: '/foerderverein/unsere-projekte', component: projektübersicht },
  { path: '/foerderverein/unsere-projekte/:slug', component: projekt },
  // Alte Adressen weiterhin erreichbar halten
  { path: '/foerderverein/aktuelle-projekte', redirect: '/foerderverein/unsere-projekte' },
  { path: '/foerderverein/projekt/:slug', redirect: (to) => `/foerderverein/unsere-projekte/${to.params.slug}` },
  { path: '/foerderverein/veranstaltungen', component: veranstaltungen_foerderverein },
  { path: '/ueberUns/einsatzabteilung', component: ueberUnsein },
  { path: '/ueberUns/jugendfeuerwehr', component: ueberUnsjug },
  { path: '/ueberUns/foerderverein', component: ueberUnsfoe },
  { path: '/historie', component: historie }
]
