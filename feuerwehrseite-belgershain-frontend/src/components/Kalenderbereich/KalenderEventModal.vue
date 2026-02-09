<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div
      class="modal-card"
      role="dialog"
      aria-modal="true"
      :aria-label="`Termin: ${event.title}`"
    >
      <div class="modal-head">
        <div class="modal-title-wrap">
          <div class="modal-title">{{ event.title }}</div>
          <div class="modal-sub">
            <span class="pill" v-if="event.category">{{ event.category }}</span>
            <span class="dot">•</span>
            <span>{{ prettyDate(event.date) }}</span>
          </div>
        </div>

        <button ref="closeBtn" class="modal-close" @click="$emit('close')" aria-label="Schließen">✕</button>
      </div>

      <div class="modal-body">
        <div class="info-grid">
          <div class="info-row">
            <div class="info-label">Zeit</div>
            <div class="info-value">
              {{ event.time || "—" }}
              <span v-if="event.endTime">–{{ event.endTime }}</span>
            </div>
          </div>

          <div class="info-row">
            <div class="info-label">Ort</div>
            <div class="info-value">{{ event.location || "—" }}</div>
          </div>
        </div>

        <div class="desc" v-if="event.description">
          {{ event.description }}
        </div>

        <div class="modal-actions">
          <button class="primary" @click="$emit('close')">Schließen</button>
        </div>
      </div>

      <div class="modal-accent" :style="{ background: event.color || '#409EFF' }"></div>
    </div>
  </div>
</template>

<script>
export default {
  name: "KalenderEventModal",
  props: {
    event: { type: Object, required: true },
  },
  mounted() {
    // ESC schließt
    this._onKey = (e) => {
      if (e.key === "Escape") this.$emit("close");
    };
    window.addEventListener("keydown", this._onKey);
    this.$nextTick(() => {
      this.$refs.closeBtn?.focus?.();
    });
  },
  beforeUnmount() {
    window.removeEventListener("keydown", this._onKey);
  },
  methods: {
    prettyDate(iso) {
      if (!iso) return "—";
      const d = new Date(iso);
      return d.toLocaleDateString("de-DE", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    },
  },
};
</script>
