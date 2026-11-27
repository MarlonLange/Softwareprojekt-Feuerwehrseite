<template>
  <div
    class="kalender-container"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
  >
    <KalenderToolbar
      :month="month"
      :year="year"
      :view="view"
      :calendarWeek="calendarWeek"
      :isMobile="isMobile"
      :allowWeek="!isMobile"
      @prev="prev"
      @next="next"
      @today="goToday"
      @changeView="changeView"
      @changeDate="setDate"
    />

    <div class="kalender-filter" role="group" aria-label="Bereiche filtern">
      <span class="kalender-filter-label">Bereiche:</span>
      <el-checkbox-group v-model="aktiveFilter" class="kalender-filter-group">
        <el-checkbox-button
          v-for="f in filterOptionen"
          :key="f.key"
          :value="f.key"
        >
          {{ f.label }}
        </el-checkbox-button>
      </el-checkbox-group>
    </div>

    <!-- MONTH (DESKTOP/TABLET) -->
    <div v-if="view === 'month' && !isMobile" class="month-grid" role="grid" aria-label="Monatsansicht">
      <div
        class="weekday"
        v-for="(d, idx) in weekdays"
        :key="d"
        :class="{ weekend: idx >= 5 }"
        role="columnheader"
      >
        {{ d }}
      </div>

      <div
        v-for="day in days"
        :key="day.date"
        class="day-cell"
        :class="{ empty: day.empty, today: day.isToday, weekend: day.isWeekend }"
        role="gridcell"
      >
        <template v-if="!day.empty">
          <span class="day-number">{{ day.day }}</span>

          <!-- Use native buttons for keyboard + touch correctness -->
          <button
            v-for="event in day.events"
            :key="event.id"
            type="button"
            class="event-chip"
            :style="{ background: event.color || 'var(--kal-primary)' }"
            :aria-label="eventAriaLabel(event)"
            @click="openEvent(event)"
          >
            {{ event.title }}

            <div class="event-preview">
              {{ event.time || '—' }}<span v-if="event.endTime">–{{ event.endTime }}</span>
              <span v-if="event.location"> · {{ event.location }}</span>
            </div>
          </button>
        </template>
      </div>
    </div>

    <!-- MONTH (MOBILE): agenda (days-with-events only) -->
    <div v-if="view === 'month' && isMobile" class="agenda-wrap" aria-label="Monatstermine">
      <div v-if="isLoading" class="agenda-empty">Lade Termine…</div>
      <div v-else-if="loadError" class="agenda-empty">{{ loadError }}</div>

      <template v-else>
        <section
          v-for="d in monthAgenda"
          :key="d.date"
          class="agenda-day"
          :class="{ today: d.isToday, weekend: d.isWeekend }"
        >
          <header class="agenda-day-head">
            <div class="agenda-day-title">{{ d.pretty }}</div>
            <div class="agenda-day-sub">{{ d.weekday }}</div>
          </header>

          <button
            v-for="event in d.events"
            :key="event.id"
            type="button"
            class="agenda-event"
            :style="{ borderLeftColor: event.color || 'var(--kal-primary)' }"
            :aria-label="eventAriaLabel(event)"
            @click="openEvent(event)"
          >
            <div class="time">
              {{ event.time || '—' }}<span v-if="event.endTime">–{{ event.endTime }}</span>
            </div>
            <div class="title">{{ event.title }}</div>
            <div class="meta">{{ event.location || '—' }}</div>
          </button>
        </section>

        <div v-if="monthAgenda.length === 0" class="agenda-empty">
          {{ aktiveFilter.length ? "Keine Termine in diesem Monat." : "Kein Bereich ausgewählt." }}
        </div>
      </template>
    </div>

    <!-- WEEK (DESKTOP ONLY) -->
    <div v-if="view === 'week' && !isMobile" class="week-timeline-wrap" aria-label="Wochenansicht">
      <div class="week-timeline-head">
        <div class="week-timeline-corner"></div>

        <!-- shared X-scroller -->
        <div class="week-x-scroll" ref="weekXScroll" @scroll="syncWeekXScrollHead">
          <div class="week-timeline-days">
            <div
              class="week-timeline-dayhead"
              v-for="d in weekDaysComputed"
              :key="d.date"
              :class="{ today: d.isToday, weekend: d.isWeekend }"
            >
              <div class="dow">{{ d.weekday }}</div>
              <div class="dom">{{ d.day }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Y-scroller -->
      <div class="week-timeline-body" ref="timelineScroll">
        <div class="week-timeline-hours" aria-hidden="true">
          <div class="hour" v-for="h in timelineHourLabels" :key="h">
            {{ String(h).padStart(2, "0") }}:00
          </div>
        </div>

        <!-- same X-scroller as header -->
        <div class="week-x-scroll" ref="weekXScrollBody" @scroll="syncWeekXScroll">
          <div class="week-timeline-grid">
            <div
              class="week-timeline-daycol"
              v-for="d in weekTimelineDays"
              :key="d.date"
              :class="{ today: d.isToday, weekend: d.isWeekend }"
              :style="{ height: dayColHeight + 'px' }"
            >
              <div class="hour-line" v-for="n in timelineSlotCount" :key="n"></div>

              <!-- timeline events are buttons -->
              <button
                v-for="e in d.timelineEvents"
                :key="e.id"
                type="button"
                class="timeline-event"
                :style="{
                  top: e.topPx + 'px',
                  height: e.heightPx + 'px',
                  background: e.color || 'var(--kal-primary)'
                }"
                :aria-label="eventAriaLabel(e)"
                @click="openEvent(e)"
              >
                <div class="timeline-title">{{ e.title }}</div>
                <div class="timeline-meta">
                  {{ e.time || '—' }}<span v-if="e.endTime">–{{ e.endTime }}</span>
                  <span v-if="e.location"> · {{ e.location }}</span>
                </div>
                <div class="event-preview">{{ e.description }}</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="week-swipe-hint">
        <span>⇆ Wische links/rechts zum Wochenwechsel</span>
      </div>
    </div>

    <KalenderEventModal
      v-if="selectedEvent"
      :event="selectedEvent"
      @close="selectedEvent = null"
    />
  </div>

<section class="kal-export" aria-label="Kalender exportieren oder abonnieren">
  <div class="kal-export-card">
    <div class="kal-export-text">
      <div class="kal-export-title">Kalender exportieren</div>
      <div class="kal-export-sub">
        Lade die Termine als <strong>.ics</strong> herunter oder abonniere den Kalender in deiner Kalender-App
        (Apple, Google, Outlook).
        Exportiert werden nur die oben ausgewählten Bereiche<template v-if="exportBereicheLabel">: <strong>{{ exportBereicheLabel }}</strong></template>.
      </div>
    </div>

    <div class="kal-export-actions">
      <a
        v-if="aktiveFilter.length"
        class="kal-btn kal-btn-primary"
        :href="icsUrlDownload"
        target="_blank"
        rel="noopener"
      >
        .ics herunterladen
      </a>
      <span v-else class="kal-btn kal-btn-primary is-disabled" aria-disabled="true">
        .ics herunterladen
      </span>

      <button class="kal-btn kal-btn-ghost" type="button" :disabled="!aktiveFilter.length" @click="copyIcsUrl">
        Kalender abonnieren
      </button>
    </div>

    <div class="kal-export-hint">
      <span class="dot"></span>
      Tipp: In Apple Kalender über “Ablage → Neues Kalenderabonnement…”. In Google Kalender über “Weitere Kalender → Per URL”.
    </div>
  </div>
</section>
</template>

<script>
import KalenderToolbar from "./kalenderToolbar.vue";
import KalenderEventModal from "./kalenderEventModal.vue";
import "@/assets/kalender.css";
import {
  setupStrapiClient,
  ladeTerminplaene,
  ladeFarbschema,
  alleTermine,
  KALENDER_FILTER,
  filterFuerBereich,
  ladeFilterAuswahl,
  speichereFilterAuswahl,
} from "@/utils/terminplan";

export default {
  name: "Kalender",
  components: { KalenderToolbar, KalenderEventModal },

  data() {
    return {
      view: "month",
      currentDate: new Date(),
      selectedEvent: null,

      // Data
      events: [],
      filterOptionen: KALENDER_FILTER,
      aktiveFilter: ladeFilterAuswahl(),
      isLoading: false,
      loadError: null,

      // Reactive mobile detection (matchMedia)
      isMobile: false,
      _mql: null,
      _onMqChange: null,

      // Window listeners
      _onResize: null,

      // Strapi client
      _strapiClient: null,

      // Swipe state
      touchStartX: 0,
      touchStartY: 0,
      touchDx: 0,
      touchDy: 0,
      touchMoved: false,

      // Timeline config
      timelineStartHour: 0,
      timelineEndHour: 24,
      timelineHourHeight: 56,
      weekFocusStartHour: 8,
      weekFocusEndHour: 20,
    };
  },

  computed: {
    icsBase() {
      // Backend-Origin: entweder env oder same-origin
      return `${window.location.origin}/calendar.ics`;
    },
    icsToken() {
      // wenn du Token nutzt: aus env oder user/login ableiten
      return import.meta.env.VITE_ICS_TOKEN || "";
    },
    /** Ausgewählte Bereiche in fester Reihenfolge, z. B. "aktive,veranstaltungen". */
    icsBereiche() {
      return this.filterOptionen
        .map((f) => f.key)
        .filter((k) => this.aktiveFilter.includes(k))
        .join(",");
    },
    exportBereicheLabel() {
      return this.filterOptionen
        .filter((f) => this.aktiveFilter.includes(f.key))
        .map((f) => f.label)
        .join(", ");
    },
    icsUrlDownload() {
      return this.icsUrl({ download: "1" });
    },
    icsUrlSubscribe() {
      return this.icsUrl();
    },
    month() {
      return this.currentDate.getMonth();
    },
    year() {
      return this.currentDate.getFullYear();
    },

    todayISO() {
      const t = new Date();
      t.setHours(0, 0, 0, 0);
      return this.toLocalISO(t);
    },

    calendarWeek() {
      // ISO week number (Monday-based)
      const date = new Date(this.currentDate);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
      const week1 = new Date(date.getFullYear(), 0, 4);

      return (
        1 +
        Math.round(
          (((date - week1) / 86400000) - 3 + ((week1.getDay() + 6) % 7)) / 7
        )
      );
    },

    weekdays() {
      return ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    },

    /**
     * Nur Termine, die zu mindestens einem aktiven Bereichs-Filter gehören.
     */
    gefilterteEvents() {
      const aktiv = new Set(this.aktiveFilter);
      return (this.events || []).filter((e) => (e.filter || []).some((k) => aktiv.has(k)));
    },

    /**
     * Index events by ISO date for cheaper lookups than repeated .filter().
     */
    eventsByDate() {
      const map = Object.create(null);
      for (const e of this.gefilterteEvents) {
        if (!e || !e.date) continue;
        (map[e.date] ||= []).push(e);
      }
      // Sort events within each day by start time
      for (const date of Object.keys(map)) {
        map[date].sort((a, b) => {
          const am = this.parseTimeToMinutes(a.time) ?? 0;
          const bm = this.parseTimeToMinutes(b.time) ?? 0;
          return am - bm;
        });
      }
      return map;
    },

    /**
     * Desktop month grid cells (includes leading empty alignment cells).
     */
    days() {
      const y = this.year;
      const m = this.month;

      const firstOfMonth = new Date(y, m, 1);
      const lastOfMonth = new Date(y, m + 1, 0);

      // Mo=0..So=6
      const firstWeekday = (firstOfMonth.getDay() + 6) % 7;

      const cells = [];

      // Leading empty cells for grid alignment
      for (let i = 0; i < firstWeekday; i++) {
        cells.push({ date: `empty-${i}`, empty: true });
      }

      for (let d = 1; d <= lastOfMonth.getDate(); d++) {
        const dt = new Date(y, m, d);
        const dow = dt.getDay();
        const isWeekend = dow === 0 || dow === 6;

        const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

        cells.push({
          empty: false,
          day: d,
          date: dateStr,
          isToday: dateStr === this.todayISO,
          isWeekend,
          events: this.eventsByDate[dateStr] || [],
        });
      }

      return cells;
    },

    /**
     * Mobile agenda: days-with-events only, grouped by date for current month.
     */
    monthAgenda() {
      const y = this.year;
      const m = this.month;
      const first = new Date(y, m, 1);
      const last = new Date(y, m + 1, 0);

      const startISO = this.toLocalISO(first);
      const endISO = this.toLocalISO(last);

      const dates = Object.keys(this.eventsByDate)
        .filter((iso) => iso >= startISO && iso <= endISO)
        .sort();

      return dates.map((iso) => {
        const d = this.safeLocalDateFromISO(iso);
        const dow = d ? d.getDay() : 0;
        const isWeekend = dow === 0 || dow === 6;

        return {
          date: iso,
          isToday: iso === this.todayISO,
          isWeekend,
          weekday: d
            ? d.toLocaleDateString("de-DE", { weekday: "long" })
            : "—",
          pretty: d
            ? d.toLocaleDateString("de-DE", {
                weekday: "short",
                day: "2-digit",
                month: "long",
                year: "numeric",
              })
            : iso,
          events: this.eventsByDate[iso] || [],
        };
      });
    },

    weekDaysComputed() {
      const base = this.getWeekStart(this.currentDate);

      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(base);
        d.setDate(base.getDate() + i);

        const dateStr = this.toLocalISO(d);
        const dow = d.getDay();
        const isWeekend = dow === 0 || dow === 6;

        return {
          weekday: d.toLocaleDateString("de-DE", { weekday: "short" }),
          day: d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }),
          date: dateStr,
          isToday: dateStr === this.todayISO,
          isWeekend,
        };
      });
    },

    dayColHeight() {
      return 24 * this.timelineHourHeight;
    },
    timelineSlotCount() {
      return 24;
    },
    timelineHourLabels() {
      return Array.from({ length: 24 }, (_, i) => i);
    },

    weekTimelineDays() {
      const base = this.getWeekStart(this.currentDate);

      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(base);
        d.setDate(base.getDate() + i);

        const dateStr = this.toLocalISO(d);
        const dow = d.getDay();
        const isWeekend = dow === 0 || dow === 6;

        const dayEvents = (this.eventsByDate[dateStr] || [])
          .map((e) => this.toTimelineEvent(e))
          .sort((a, b) => a.startMinutes - b.startMinutes);

        return {
          date: dateStr,
          isToday: dateStr === this.todayISO,
          isWeekend,
          timelineEvents: dayEvents,
        };
      });
    },
  },

  mounted() {
    this.setupStrapiClient();
    this.fetchEventsFromStrapi();

    this.setupMobileMediaQuery();

    this._onResize = () => {
      if (this.view === "week" && !this.isMobile) this.updateWeekScrollbarWidth();
    };
    window.addEventListener("resize", this._onResize);

    if (this.view === "week" && !this.isMobile) {
      this.scrollWeekToFocus();
      this.$nextTick(() => this.updateWeekScrollbarWidth());
    }
  },

  beforeUnmount() {
    // matchMedia cleanup
    if (this._mql && this._onMqChange) {
      if (this._mql.removeEventListener) this._mql.removeEventListener("change", this._onMqChange);
      else if (this._mql.removeListener) this._mql.removeListener(this._onMqChange);
    }
    this._mql = null;
    this._onMqChange = null;

    // resize cleanup
    if (this._onResize) window.removeEventListener("resize", this._onResize);
    this._onResize = null;
  },

  watch: {
    view() {
      this.$nextTick(() => {
        if (this.view === "week" && !this.isMobile) {
          this.scrollWeekToFocus();
          this.updateWeekScrollbarWidth();
        }
      });
    },
    currentDate() {
      this.$nextTick(() => {
        if (this.view === "week" && !this.isMobile) {
          this.scrollWeekToFocus();
          this.updateWeekScrollbarWidth();
        }
      });
    },
    aktiveFilter(auswahl) {
      speichereFilterAuswahl(auswahl);
    },
    isMobile(newVal) {
      if (newVal && this.view === "week") this.view = "month";
    },
  },

  methods: {
    icsUrl(extra = {}) {
      const params = [];
      for (const [k, v] of Object.entries(extra)) params.push(`${k}=${encodeURIComponent(v)}`);
      // Schlüssel sind feste ASCII-Werte – Komma bleibt für eine lesbare Abo-URL unkodiert
      params.push(`bereiche=${this.icsBereiche}`);
      if (this.icsToken) params.push(`token=${encodeURIComponent(this.icsToken)}`);
      return `${this.icsBase}?${params.join("&")}`;
    },

    async copyIcsUrl() {
        if (!this.aktiveFilter.length) return;
        await navigator.clipboard.writeText(this.icsUrlSubscribe);
        alert("Abo-URL kopiert. In Kalender-App als Internetkalender hinzufügen.");
    },

    setupMobileMediaQuery() {
      if (typeof window === "undefined" || !window.matchMedia) return;

      this._mql = window.matchMedia("(max-width: 768px)");

      const apply = (matches) => {
        this.isMobile = !!matches;
        if (this.isMobile && this.view === "week") this.view = "month";
      };

      // initial
      apply(this._mql.matches);

      this._onMqChange = (e) => apply(e.matches);

      if (this._mql.addEventListener) this._mql.addEventListener("change", this._onMqChange);
      else if (this._mql.addListener) this._mql.addListener(this._onMqChange);
    },

    setupStrapiClient() {
      this._strapiClient = setupStrapiClient();
      if (!this._strapiClient) {
        this.loadError = "Strapi Client konnte nicht initialisiert werden (VITE_STRAPI_URL prüfen).";
      }
    },

    normalizeISODate(value) {
      if (!value) return null;
      const s = String(value).trim();
      const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
      return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
    },

    normalizeHHMM(value) {
      if (!value) return "";
      const s = String(value).trim().replace(".", ":");
      const parts = s.split(":");
      if (parts.length < 2) return "";
      const h = Number(parts[0]);
      const m = Number(parts[1]);
      if (!Number.isFinite(h) || !Number.isFinite(m)) return "";
      const hh = String(Math.max(0, Math.min(23, h))).padStart(2, "0");
      const mm = String(Math.max(0, Math.min(59, m))).padStart(2, "0");
      return `${hh}:${mm}`;
    },

      async fetchEventsFromStrapi() {
        if (!this._strapiClient) return;

        this.isLoading = true;
        this.loadError = null;

        // --- zuerst das Farbschema laden ---
        const colorScheme = await ladeFarbschema(this._strapiClient);

        try {
          // Ein Terminplan je Jahr: Dienstplan Aktive, Dienstplan Jugend (Halbjahre),
          // Termine Förderverein (Halbjahre) und Veranstaltungen
          const terminplaene = await ladeTerminplaene(this._strapiClient);
          const out = [];
          const gesehen = new Map();

          for (const terminplan of terminplaene) {
            for (const raw of alleTermine(terminplan)) {

              const dateISO = this.normalizeISODate(raw?.Datum ?? raw?.date ?? raw?.datum);
              if (!dateISO) continue;

              const category = String(raw?.Termintyp ?? raw?.category ?? "").trim();
              const title = String(raw?.Thema ?? raw?.title ?? "Termin").trim();
              const start = this.normalizeHHMM(raw?.Von ?? raw?.time ?? raw?.von);
              const end = this.normalizeHHMM(raw?.Bis ?? raw?.endTime ?? raw?.bis);

              const filter = [...new Set(
                (raw?.Bereiche ?? [raw?.Bereich]).map(filterFuerBereich).filter(Boolean)
              )];

              // Gleicher Termin in mehreren Bereichen/Jahresplänen nur einmal anzeigen,
              // aber unter allen Bereichen filterbar
              const key = `${dateISO}|${title.toLowerCase()}`;
              const vorhanden = gesehen.get(key);
              if (vorhanden) {
                for (const k of filter) if (!vorhanden.filter.includes(k)) vorhanden.filter.push(k);
                continue;
              }

              const event = {
                id: raw?.id ?? `${dateISO}-${title}-${start || "x"}`,
                title,
                date: dateISO,
                time: start,
                endTime: end,
                location: String(raw?.Ort ?? raw?.location ?? "").trim(),
                description: String(raw?.Beschreibung ?? raw?.description ?? "").trim(),
                category,
                filter,
                color: colorScheme[category] || "#1e88e5", // fallback
              };
              gesehen.set(key, event);
              out.push(event);
            }
          }

          this.events = out;
        } catch (e) {
          console.error(e);
          this.loadError = "Termine konnten nicht geladen werden.";
        } finally {
          this.isLoading = false;
        }
      },

    eventAriaLabel(event) {
      const parts = [];
      if (event?.title) parts.push(event.title);

      const d = this.safeLocalDateFromISO(event?.date);
      if (d) {
        parts.push(
          d.toLocaleDateString("de-DE", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        );
      }

      const t = event?.time || "";
      const te = event?.endTime ? ` bis ${event.endTime}` : "";
      if (t) parts.push(`um ${t}${te}`);

      if (event?.location) parts.push(`Ort ${event.location}`);

      return parts.join(", ");
    },

    safeLocalDateFromISO(iso) {
      if (!iso) return null;
      const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return null;
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const d = Number(m[3]);
      if (!y || !mo || !d) return null;
      return new Date(y, mo - 1, d);
    },

    changeView(v) {
      if (this.isMobile && v === "week") return;

      this.view = v;
      if (this.view === "week") {
        this.currentDate = this.getWeekStart(this.currentDate);
      }
    },

    updateWeekScrollbarWidth() {
      const el = this.$refs.timelineScroll;
      if (!el) return;
      const sbw = el.offsetWidth - el.clientWidth;
      this.$el.style.setProperty("--week-sbw", `${sbw}px`);
    },

    getWeekStart(date) {
      const base = new Date(date);
      base.setHours(0, 0, 0, 0);
      const day = base.getDay() || 7;
      base.setDate(base.getDate() - day + 1);
      return base;
    },

    scrollWeekToFocus() {
      const el = this.$refs.timelineScroll;
      if (!el) return;
      const top = (this.weekFocusStartHour - this.timelineStartHour) * this.timelineHourHeight;
      el.scrollTop = Math.max(0, top);
    },

    goToday() {
      const t = new Date();
      t.setHours(0, 0, 0, 0);
      this.currentDate = this.view === "week" ? this.getWeekStart(t) : t;
    },

    prev() {
      const d = new Date(this.currentDate);
      if (this.view === "week") d.setDate(d.getDate() - 7);
      else d.setMonth(d.getMonth() - 1);
      this.currentDate = d;
    },

    next() {
      const d = new Date(this.currentDate);
      if (this.view === "week") d.setDate(d.getDate() + 7);
      else d.setMonth(d.getMonth() + 1);
      this.currentDate = d;
    },

    setDate({ month, year }) {
      const d = new Date(this.currentDate);
      d.setFullYear(year);
      d.setMonth(month);
      this.currentDate = this.view === "week" ? this.getWeekStart(d) : d;
    },

    openEvent(event) {
      this.selectedEvent = event;
    },

    // Swipe handling (mobile)
    onTouchStart(e) {
      const t = e.touches[0];
      this.touchStartX = t.clientX;
      this.touchStartY = t.clientY;
      this.touchDx = 0;
      this.touchDy = 0;
      this.touchMoved = false;
    },

    onTouchMove(e) {
      const t = e.touches[0];
      this.touchDx = t.clientX - this.touchStartX;
      this.touchDy = t.clientY - this.touchStartY;
      if (Math.abs(this.touchDx) > 10) this.touchMoved = true;
    },

    onTouchEnd() {
      if (!this.touchMoved) return;

      const absX = Math.abs(this.touchDx);
      const absY = Math.abs(this.touchDy);

      if (absX < 55 || absX < absY) return;

      if (this.touchDx > 0) this.prev();
      else this.next();
    },

    // Time helpers
    parseTimeToMinutes(value) {
      if (!value) return null;
      const s = String(value).trim().replace(".", ":");
      const parts = s.split(":");
      if (parts.length < 2) return null;

      const h = Number(parts[0]);
      const m = Number(parts[1]);

      if (!Number.isFinite(h) || !Number.isFinite(m)) return null;

      const hh = Math.max(0, Math.min(23, h));
      const mm = Math.max(0, Math.min(59, m));
      return hh * 60 + mm;
    },

    toTimelineEvent(event) {
      const start = this.parseTimeToMinutes(event.time);
      const endRaw = this.parseTimeToMinutes(event.endTime);

      const safeStart = start ?? 0;
      let safeEnd = endRaw ?? (safeStart + 60);

      // If end <= start (bad data), assume +60 minutes
      if (safeEnd <= safeStart) safeEnd = safeStart + 60;

      const minStart = 0;
      const maxEnd = 24 * 60;

      const clampedStart = Math.max(safeStart, minStart);
      const clampedEnd = Math.min(safeEnd, maxEnd);

      const minutesFromStart = clampedStart - minStart;
      const duration = Math.max(20, clampedEnd - clampedStart);

      const topPx = (minutesFromStart / 60) * this.timelineHourHeight;
      const heightPx = (duration / 60) * this.timelineHourHeight;

      return {
        ...event,
        startMinutes: safeStart,
        endMinutes: safeEnd,
        topPx,
        heightPx,
      };
    },

    toLocalISO(d) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    },

    syncWeekXScroll(e) {
      const x = e.target.scrollLeft;
      const head = this.$refs.weekXScroll;
      if (head && head.scrollLeft !== x) head.scrollLeft = x;
    },

    syncWeekXScrollHead(e) {
      const x = e.target.scrollLeft;
      const body = this.$refs.weekXScrollBody;
      if (body && body.scrollLeft !== x) body.scrollLeft = x;
    },
  },
};
</script>
