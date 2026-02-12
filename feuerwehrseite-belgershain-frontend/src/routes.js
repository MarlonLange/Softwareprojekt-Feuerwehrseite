import Start from './components/start.vue'
import Login from './components/login.vue'
import Dienstplan from './components/Einsatzabteilung/Dienstplan.vue'
import Kontakt from './components/Einsatzabteilung/Kontakt.vue'
import Impressum from './components/Impressum.vue'
import Datenschutzerklaerung from './components/Datenschutzerklaerung.vue'
import Kalender from './components/Kalenderbereich/Kalender.vue'
import Satzung_Foerderverein from './components/Foerderverein/Satzung_Foerderverein.vue'

export default [
  { path: '/', component: Start},
  { path: '/login', component: Login },
  { path: '/Einsatzabteilung/Dienstplan', component: Dienstplan },
  { path: '/Einsatzabteilung/Kontakt', component: Kontakt },
  { path: '/Impressum', component: Impressum },
  { path: '/Datenschutzerklaerung', component: Datenschutzerklaerung },
  { path: '/Kalenderbereich/Kalender', component: Kalender },
  { path: '/Foerderverein/Satzung_Foerderverein', component: Satzung_Foerderverein}
]
