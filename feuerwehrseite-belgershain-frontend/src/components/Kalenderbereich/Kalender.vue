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
      @prev="prev"
      @next="next"
      @today="goToday"
      @changeView="changeView"
      @changeDate="setDate"
    />

    <!-- MONATSANSICHT -->
    <div v-if="view === 'month'" class="month-grid">
      <div
        class="weekday"
        v-for="(d, idx) in weekdays"
        :key="d"
        :class="{ weekend: idx >= 5 }"
      > {{ d }}
      </div>


      <div
        v-for="day in days"
        :key="day.date"
        class="day-cell"
        :class="{ empty: day.empty, today: day.isToday, weekend: day.isWeekend }"
      >
        <template v-if="!day.empty">
          <span class="day-number">{{ day.day }}</span>

          <div
            v-for="event in day.events"
            :key="event.id"
            class="event-chip"
            :style="{ background: event.color }"
            @click="openEvent(event)"
          >
            {{ event.title }}

            <div class="event-preview">
              {{ event.time }}<span v-if="event.endTime">–{{ event.endTime }}</span>
              · {{ event.location }}
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- WOCHENANSICHT (TIMELINE) -->
    <div v-if="view === 'week'" class="week-timeline-wrap">
      <div class="week-timeline-head">
      <div class="week-timeline-corner"></div>

      <!-- gemeinsamer X-Scroller -->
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

    <!-- Y-Scroller -->
    <div class="week-timeline-body" ref="timelineScroll">
      <div class="week-timeline-hours">
        <div class="hour" v-for="h in timelineHourLabels" :key="h">
          {{ String(h).padStart(2, "0") }}:00
        </div>
      </div>

      <!-- gleicher X-Scroller wie oben -->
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

            <div
              v-for="e in d.timelineEvents"
              :key="e.id"
              class="timeline-event"
              :style="{
                top: e.topPx + 'px',
                height: e.heightPx + 'px',
                background: e.color
              }"
              @click="openEvent(e)"
            >
              <div class="timeline-title">{{ e.title }}</div>
              <div class="timeline-meta">
                {{ e.time }}<span v-if="e.endTime">–{{ e.endTime }}</span> · {{ e.location }}
              </div>
              <div class="event-preview">{{ e.description }}</div>
            </div>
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
</template>

<script>
import KalenderToolbar from "./KalenderToolbar.vue";
import KalenderEventModal from "./KalenderEventModal.vue";
import "@/assets/kalender.css";
import { strapi } from '@strapi/client';
import { ref, onMounted } from "vue";    

export default {
  components: { KalenderToolbar, KalenderEventModal },

  data() {
    const client = strapi({
      baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
      auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
    });

    const events = ref([]);

    onMounted(async () => {
      let dienstplaene = (await client.collection('dienstplans').find({
        populate: "*",
      }));

      /*
      Bis: "20:45:00.000"
      Datum: "2026-02-05"
      Gruppe: "Alle"
      Intern: false
      Tag: "Donnerstag"
      Termintyp: "Dienst"
      Thema: "Dienstabend"
      Verantwortlicher: null
      Von: "18:30:00.000"
      id: 4
      */

      const color_scheme = {
        "Dienst": "#e53935",
        "Arbeitseinsatz": "#1e88e5",
        "Weiterbildung": "#1e88e5",
        "Veranstaltung": "#1e88e5",
        "wichtiger Dienst/Sicherheitsbelehrung": "#1e88e5",
      }

      for (let dienstplan of dienstplaene.data) {
        for (let eintrag of dienstplan.Dienstplaneintrag) {
          events.value.push({
            id: eintrag.id,
            title: eintrag.Thema,
            date: eintrag.Datum,
            time: eintrag.Von.split(":").slice(0, 2).join(":"),
            endTime: eintrag.Bis.split(":").slice(0, 2).join(":"),
            location: "TODO",
            description: "Regulärer Dienstabend.",
            category: eintrag.Termintyp,
            color: color_scheme[eintrag.Termintyp],
          })
        }
      }
    });

    return {
      view: "month",
      currentDate: new Date(),
      selectedEvent: null,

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

      // 🔴 Später aus DB/API laden
      events: events /* [
        {
          id: 1,
          title: "Dienstabend",
          date: "2026-02-05",
          time: "18:00",
          endTime: "20:00",
          location: "Gerätehaus",
          description: "Regulärer Dienstabend.",
          category: "Dienst",
          color: "#e53935",
        },
        {
          id: 2,
          title: "Übung",
          date: "2026-02-12",
          time: "19:00",
          endTime: "21:00",
          location: "Halle 2",
          description: "Übung mit Atemschutz.",
          category: "Übung",
          color: "#1e88e5",
        },
      ], */
    };
  },

  computed: {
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

    days() {
      const y = this.year;
      const m = this.month;

      const firstOfMonth = new Date(y, m, 1);
      const lastOfMonth = new Date(y, m + 1, 0);

      // Mo=0..So=6
      const firstWeekday = (firstOfMonth.getDay() + 6) % 7;

      const cells = [];

      // Leere Zellen vor dem 1.
      for (let i = 0; i < firstWeekday; i++) {
        cells.push({ date: `empty-${i}`, empty: true });
      }

      // Echte Tage
      for (let d = 1; d <= lastOfMonth.getDate(); d++) {
        const dt = new Date(y, m, d);
        const dow = dt.getDay(); // So=0 ... Sa=6
        const isWeekend = dow === 0 || dow === 6;

        const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

        cells.push({
          empty: false,
          day: d,
          date: dateStr,
          isToday: dateStr === this.todayISO,
          isWeekend,
          events: this.events.filter((e) => e.date === dateStr),
        });
      }

      return cells;
    },

    weekDaysComputed() {
      const base = this.getWeekStart(this.currentDate); // Monday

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
          events: this.events.filter((e) => e.date === dateStr),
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
      return Array.from({ length: 24 }, (_, i) => i); // 0..23
    },

    weekTimelineDays() {
      const base = this.getWeekStart(this.currentDate);

      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(base);
        d.setDate(base.getDate() + i);

        const dateStr = this.toLocalISO(d);
        const dow = d.getDay();
        const isWeekend = dow === 0 || dow === 6;

        const dayEvents = this.events
          .filter((e) => e.date === dateStr)
          .map((e) => this.toTimelineEvent(e));

        dayEvents.sort((a, b) => a.startMinutes - b.startMinutes);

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
    if (this.view === "week") {
      this.scrollWeekToFocus();
      this.$nextTick(() => this.updateWeekScrollbarWidth());
    }
    window.addEventListener("resize", this.updateWeekScrollbarWidth);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.updateWeekScrollbarWidth);
  },
  watch: {
    view() {
      this.$nextTick(() => {
        if (this.view === "week") {
          this.scrollWeekToFocus();
          this.updateWeekScrollbarWidth();
        }
      });
    },
    currentDate() {
      this.$nextTick(() => {
        if (this.view === "week") {
          this.scrollWeekToFocus();
          this.updateWeekScrollbarWidth();
        }
      });
    },
  },

  methods: {
    changeView(v) {
      this.view = v;
      if (this.view === "week") {
        this.currentDate = this.getWeekStart(this.currentDate);
      }
    },

    updateWeekScrollbarWidth() {
      const el = this.$refs.timelineScroll; // dein Y-Scroller
      if (!el) return;
      const sbw = el.offsetWidth - el.clientWidth; // echte Scrollbar-Breite
      this.$el.style.setProperty("--week-sbw", `${sbw}px`);
    },

    getWeekStart(date) {
      const base = new Date(date);
      base.setHours(0, 0, 0, 0);
      const day = base.getDay() || 7; // So=0 -> 7
      base.setDate(base.getDate() - day + 1); // Monday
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

    // -------- Swipe handling (mobile) --------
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

    // -------- Timeline helpers --------
    parseTimeToMinutes(hhmm) {
      if (!hhmm) return null;
      const s = String(hhmm).trim();

      // erlaubt "18:00" und "18.00"
      const normalized = s.replace(".", ":");
      const parts = normalized.split(":");
      if (parts.length !== 2) return null;

      const h = Number(parts[0]);
      const m = Number(parts[1]);

      if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
      return h * 60 + m;
    },

    toTimelineEvent(event) {
      const start = this.parseTimeToMinutes(event.time);
      const endRaw = this.parseTimeToMinutes(event.endTime);

      // wenn start fehlt -> nicht rendern (oder auf 0 setzen)
      const safeStart = start ?? 0;
      const safeEnd = (endRaw ?? (safeStart + 60));

      // timeline range in minutes
      const minStart = 0;
      const maxEnd = 24 * 60;

      // clamp
      const clampedStart = Math.max(safeStart, minStart);
      const clampedEnd = Math.min(safeEnd, maxEnd);

      const minutesFromStart = clampedStart - minStart; // immer ab 0:00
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
