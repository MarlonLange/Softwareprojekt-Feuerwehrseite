<template>
  <div class="kalender-toolbar" :class="{ 'is-mobile': isMobile }">
    <!-- Mobile: simplified nav (no week toggle, no month/year selects) -->
    <template v-if="isMobile">
      <div class="toolbar-mobile-top">
        <el-button
          @click="$emit('prev')"
          style="width: 44px"
          aria-label="Vorheriger Zeitraum"
        >
          ‹
        </el-button>

        <span class="current-label">
          {{ currentMonthLabel }} {{ localYear }}
        </span>

        <el-button
          @click="$emit('next')"
          style="width: 44px"
          aria-label="Nächster Zeitraum"
        >
          ›
        </el-button>
      </div>

      <div class="toolbar-mobile-actions">
        <el-button @click="$emit('today')">Heute</el-button>
      </div>
    </template>

    <!-- Desktop/tablet: full controls -->
    <template v-else>
      <div class="nav">
        <el-button @click="$emit('prev')" style="width: 36px" aria-label="Vorheriger Monat/Woche">‹</el-button>

        <el-select
          v-model="localMonth"
          style="width: 150px"
          @change="emitChange"
          placeholder="Monat"
          aria-label="Monat auswählen"
        >
          <el-option
            v-for="(m, i) in months"
            :key="i"
            :label="m"
            :value="i"
          />
        </el-select>

        <el-select
          v-model="localYear"
          style="width: 120px" 
          @change="emitChange"
          placeholder="Jahr"
          aria-label="Jahr auswählen"
        >
          <el-option v-for="y in years" :key="y" :label="y" :value="y" />
        </el-select>

        <el-button @click="$emit('next')" style="width: 36px" aria-label="Nächster Monat/Woche">›</el-button>

        <el-button @click="$emit('today')">Heute</el-button>
      </div>

      <span class="current-label">
        {{ currentMonthLabel }} {{ localYear }}
        <template v-if="view === 'week'">
          <el-tooltip content="Kalenderwoche" placement="top">
            <span class="kw"> · KW {{ calendarWeek ?? "-" }}</span>
          </el-tooltip>
        </template>
      </span>

      <div class="views">
        <el-button
          v-for="v in viewsToShow"
          :key="v"
          :class="['view-btn', { active: view === v }]"
          @click="$emit('changeView', v)"
        >
          {{ v === 'month' ? 'MONAT' : 'WOCHE' }}
        </el-button>
      </div>
    </template>
  </div>
</template>

<script>
export default {
  name: "KalenderToolbar",
  props: {
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    view: { type: String, required: true },
    calendarWeek: { type: Number, required: false },

    // New props:
    allowWeek: { type: Boolean, default: true },
    isMobile: { type: Boolean, default: false },
  },

  data() {
    return {
      localMonth: 0,
      localYear: 0,
      months: [
        "Januar","Februar","März","April","Mai","Juni",
        "Juli","August","September","Oktober","November","Dezember"
      ],
    };
  },

  computed: {
    years() {
      const current = new Date().getFullYear();
      return Array.from({ length: 10 }, (_, i) => current - 5 + i);
    },

    currentMonthLabel() {
      const idx = Number(this.localMonth);
      return this.months[idx] ?? "—";
    },

    viewsToShow() {
      return this.allowWeek ? ["month", "week"] : ["month"];
    },
  },

  watch: {
    month: {
      immediate: true,
      handler(v) {
        const n = Number(v);
        this.localMonth = Number.isFinite(n) ? n : 0;
      },
    },
    year: {
      immediate: true,
      handler(v) {
        const n = Number(v);
        this.localYear = Number.isFinite(n) ? n : new Date().getFullYear();
      },
    },
  },

  methods: {
    emitChange() {
      this.$emit("changeDate", {
        month: Number(this.localMonth),
        year: Number(this.localYear),
      });
    },
  },
};
</script>
