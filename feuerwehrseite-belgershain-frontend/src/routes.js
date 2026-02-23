import start from './components/start.vue'
import login from './components/login.vue'
import dienstplan from './components/einsatzabteilung/dienstplan.vue'
import satzung from './components/einsatzabteilung/satzung.vue'
import kontakt from './components/einsatzabteilung/kontakt.vue'
import impressum from './components/impressum.vue'
import datenschutzerklaerung from './components/datenschutzerklaerung.vue'
import kalender from './components/kalenderbereich/kalender.vue';

export default [
  { path: '/', component: start},
  { path: '/login', component: login },
  { path: '/einsatzabteilung/satzung', component: satzung },
  { path: '/einsatzabteilung/dienstplan', component: dienstplan },
  { path: '/einsatzabteilung/kontakt', component: kontakt },
  { path: '/impressum', component: impressum },
  { path: '/datenschutzerklaerung', component: datenschutzerklaerung },
  { path: '/kalenderbereich/kalender', component: kalender }
]
