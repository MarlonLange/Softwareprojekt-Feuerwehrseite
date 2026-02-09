<template>
  <div class="kalender-toolbar">
    <div class="nav">
      <el-button @click="$emit('prev')" style="width: 36px">‹</el-button>

      <el-select
        v-model="localMonth"
        style="width: 150px"
        @change="emitChange"
        placeholder="Monat"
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
      >
        <el-option v-for="y in years" :key="y" :label="y" :value="y" />
      </el-select>

      <el-button @click="$emit('next')" style="width: 36px">›</el-button>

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
        v-for="v in ['month', 'week']"
        :key="v"
        :class="['view-btn', { active: view === v }]"
        @click="$emit('changeView', v)"
      >
        {{ v === 'month' ? 'MONAT' : 'WOCHE' }}
      </el-button>
    </div>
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

    // verhindert Redscreen wenn localMonth kurz null/undefined ist
    currentMonthLabel() {
      const idx = Number(this.localMonth);
      return this.months[idx] ?? "—";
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
      // verhindert, dass month/year als String rausgehen
      this.$emit("changeDate", {
        month: Number(this.localMonth),
        year: Number(this.localYear),
      });
    },
  },
};
</script>
