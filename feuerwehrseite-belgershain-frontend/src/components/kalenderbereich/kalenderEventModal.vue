<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div
      ref="dialog"
      class="modal-card"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :aria-describedby="descId"
      tabindex="-1"
    >
      <div class="modal-head">
        <div class="modal-title-wrap">
          <div class="modal-title" :id="titleId">{{ event.title }}</div>
          <div class="modal-sub">
            <span class="pill" v-if="event.category">{{ event.category }}</span>
            <span class="dot">•</span>
            <span>{{ prettyDate(event.date) }}</span>
          </div>
        </div>
      </div>

      <div class="modal-body" :id="descId">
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
          <button class="primary" type="button" @click="$emit('close')">Schließen</button>
        </div>
      </div>

      <div class="modal-accent" :style="{ background: event.color || 'var(--kal-primary)' }"></div>
    </div>
  </div>
</template>

<script>
export default {
  name: "KalenderEventModal",
  props: {
    event: { type: Object, required: true },
  },

  data() {
    const uid = Math.random().toString(36).slice(2);
    return {
      uid,
      _onKeydown: null,
      _previouslyFocused: null,
      _previousBodyOverflow: null,
    };
  },

  computed: {
    titleId() {
      return `kal-modal-title-${this.uid}`;
    },
    descId() {
      return `kal-modal-desc-${this.uid}`;
    },
  },

  mounted() {
    // Store and later restore focus to the triggering control (WAI dialog expectations).
    this._previouslyFocused = document.activeElement;

    // Prevent background scroll while modal is open (optional but improves UX).
    this._previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus the close button first (predictable, always available).
    this.$nextTick(() => {
      this.$refs.dialog?.focus?.();
    });

    // Basic focus trap + ESC close.
    this._onKeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        this.$emit("close");
        return;
      }

      if (e.key !== "Tab") return;

      const dialog = this.$refs.dialog;
      if (!dialog) return;

      const focusables = this.getFocusable(dialog);
      if (focusables.length === 0) {
        e.preventDefault();
        dialog.focus?.();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || active === dialog) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", this._onKeydown);
  },

  beforeUnmount() {
    window.removeEventListener("keydown", this._onKeydown);

    // Restore scroll
    document.body.style.overflow = this._previousBodyOverflow ?? "";

    // Restore focus (if still possible)
    const el = this._previouslyFocused;
    if (el && typeof el.focus === "function") {
      // Delay helps if parent just re-rendered after closing.
      setTimeout(() => el.focus(), 0);
    }
  },

  methods: {
    // Return focusable elements for focus trapping
    getFocusable(root) {
      const selectors = [
        "a[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        "[tabindex]:not([tabindex='-1'])",
      ];
      return Array.from(root.querySelectorAll(selectors.join(",")))
        .filter((el) => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden"));
    },

    // Avoid parsing YYYY-MM-DD as UTC by constructing Date from components.
    prettyDate(iso) {
      if (!iso) return "—";
      const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return iso;

      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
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
