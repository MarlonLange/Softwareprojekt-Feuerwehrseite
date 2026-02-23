import start from './components/start.vue'
import login from './components/login.vue'
import dienstplan from './components/einsatzabteilung/dienstplan.vue'
import kontakt from './components/einsatzabteilung/kontakt.vue'
import impressum from './components/impressum.vue'
import datenschutzerklaerung from './components/datenschutzerklaerung.vue'
import kalender from './components/kalenderbereich/kalender.vue'
import satzung_foerderverein from './components/foerderverein/satzung.vue';

export default [
  { path: '/', component: start},
  { path: '/login', component: login },
  { path: '/einsatzabteilung/dienstplan', component: dienstplan },
  { path: '/einsatzabteilung/kontakt', component: kontakt },
  { path: '/impressum', component: impressum },
  { path: '/datenschutzerklaerung', component: datenschutzerklaerung },
  { path: '/kalenderbereich/kalender', component: kalender },
  { path: '/foerderverein/satzung', component: satzung_foerderverein}
]
