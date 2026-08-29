<script setup lang="ts">
import { type DemoConfig, demos } from '@valoric/kernel/demos';
import { onMounted, onUnmounted, ref } from 'vue';

const emit = defineEmits<{
  select: [demo: DemoConfig];
}>();

function selectDemo(demo: DemoConfig) {
  emit('select', demo);
}

// Keyboard navigation
const focusedIdx = ref(0);
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    focusedIdx.value = Math.min(focusedIdx.value + 1, demos.length - 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    focusedIdx.value = Math.max(focusedIdx.value - 1, 0);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    selectDemo(demos[focusedIdx.value]);
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="showcase">
    <!-- Hero -->
    <header class="showcase-hero">
      <div class="hero-brand">
        <span class="brand-mark">◇</span>
        <span class="brand-name">Valoric</span>
      </div>
      <h1 class="hero-title">
        Type a sentence.<br /><span class="hero-title-accent">Get a page.</span>
      </h1>
      <p class="hero-sub">
        A generative web builder on a typed substrate. Describe what you want —
        get a styled, editable page instantly.
      </p>

      <!-- Hero intent bar -->
      <div class="hero-intent">
        <slot name="intent-bar"></slot>
      </div>

      <div class="hero-proof">
        <span class="proof-pill">50ms generation</span>
        <span class="proof-dot">·</span>
        <span class="proof-pill">6 archetypes</span>
        <span class="proof-dot">·</span>
        <span class="proof-pill">editable output</span>
      </div>
    </header>

    <!-- Demo grid -->
    <section class="demo-grid">
      <article
        v-for="(demo, i) in demos"
        :key="demo.id"
        class="demo-card"
        :class="{ 'focused': focusedIdx === i }"
        :style="{ '--card-accent': `hsl(${i * 51 + 210}, 35%, 55%)`, '--card-delay': `${i * 60}ms` }"
        @click="selectDemo(demo)"
        tabindex="0"
      >
        <!-- Number -->
        <span class="card-number">{{ String(i + 1).padStart(2, '0') }}</span>

        <!-- Preview -->
        <div class="card-preview">
          <!-- SaaS: feature grid -->
          <div v-if="demo.id === 'pulse'" class="mini-page">
            <div class="mini-hero-block">
              <div class="mini-line mini-line-lg" style="width:58%"></div>
              <div class="mini-line mini-line-sm" style="width:40%"></div>
              <div class="mini-hero-cta"></div>
            </div>
            <div class="mini-feature-grid">
              <div class="mini-feature" v-for="n in 6" :key="n">
                <div class="mini-feature-dot"></div>
                <div class="mini-feature-text">
                  <div class="mini-line mini-line-xs"></div>
                  <div class="mini-line mini-line-xs mini-line-fade"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Restaurant: menu rows -->
          <div v-else-if="demo.id === 'marios'" class="mini-page">
            <div class="mini-hero-block">
              <div class="mini-line mini-line-lg" style="width:50%"></div>
              <div class="mini-line mini-line-sm" style="width:64%"></div>
            </div>
            <div class="mini-menu">
              <div class="mini-menu-row" v-for="n in 5" :key="n">
                <div class="mini-line mini-line-xs" :style="{ width: (40 + n*9) + '%' }"></div>
                <div class="mini-menu-dots"></div>
                <div class="mini-menu-price"></div>
              </div>
            </div>
          </div>

          <!-- E-commerce: product grid -->
          <div v-else-if="demo.id === 'goods'" class="mini-page">
            <div class="mini-hero-block">
              <div class="mini-line mini-line-lg" style="width:46%"></div>
              <div class="mini-line mini-line-sm" style="width:58%"></div>
            </div>
            <div class="mini-product-grid">
              <div class="mini-product" v-for="n in 4" :key="n">
                <div class="mini-product-thumb"></div>
                <div class="mini-line mini-line-xs" style="width:60%"></div>
              </div>
            </div>
          </div>

          <!-- Portfolio: project list -->
          <div v-else-if="demo.id === 'studio-north'" class="mini-page">
            <div class="mini-hero-block">
              <div class="mini-line mini-line-lg" style="width:66%"></div>
              <div class="mini-line mini-line-sm" style="width:80%; opacity:0.25"></div>
            </div>
            <div class="mini-project-list">
              <div class="mini-project-row" v-for="n in 4" :key="n">
                <div class="mini-line mini-line-xs" :style="{ width: (50 + n*7) + '%' }"></div>
                <div class="mini-project-year"></div>
              </div>
            </div>
          </div>

          <!-- Event: speaker cards -->
          <div v-else-if="demo.id === 'merge'" class="mini-page">
            <div class="mini-hero-block">
              <div class="mini-line mini-line-lg" style="width:56%"></div>
              <div class="mini-line mini-line-sm" style="width:48%"></div>
              <div class="mini-hero-cta"></div>
            </div>
            <div class="mini-speaker-grid">
              <div class="mini-speaker" v-for="n in 6" :key="n">
                <div class="mini-speaker-avatar"></div>
                <div class="mini-line mini-line-xs" style="width:70%"></div>
              </div>
            </div>
          </div>

          <!-- Fitness: schedule rows -->
          <div v-else-if="demo.id === 'move'" class="mini-page">
            <div class="mini-hero-block">
              <div class="mini-line mini-line-lg" style="width:42%"></div>
              <div class="mini-line mini-line-sm" style="width:60%"></div>
            </div>
            <div class="mini-schedule">
              <div class="mini-schedule-row" v-for="n in 5" :key="n">
                <div class="mini-schedule-dot"></div>
                <div class="mini-line mini-line-xs" :style="{ width: (35 + n*10) + '%' }"></div>
                <div class="mini-schedule-time"></div>
              </div>
            </div>
          </div>

          <!-- Hover overlay -->
          <div class="card-overlay">
            <span class="card-cta">Open demo →</span>
          </div>
        </div>

        <!-- Meta -->
        <div class="card-meta">
          <span class="card-name">{{ demo.name }}</span>
          <span class="card-archetype">{{ demo.archetype }}</span>
        </div>
      </article>
    </section>

    <!-- Footer -->
    <footer class="showcase-footer">
      <span>Generative web builder</span>
      <span class="dot">·</span>
      <span>Typed IR substrate</span>
      <span class="dot">·</span>
      <span>Editable output</span>
    </footer>
  </div>
</template>

<style scoped>
/* ─────────────────────────────────────────────
   SHOWCASE — editorial grid, Readymag-grade
   ───────────────────────────────────────────── */
.showcase {
  min-height: 100vh;
  overflow-y: auto;
  scroll-behavior: smooth;
  background: var(--paper-10);
}

/* ── Hero ── */
.showcase-hero {
  padding: 80px 40px 64px;
  text-align: center;
  position: relative;
  overflow: hidden;
}
/* subtle dot-grid texture in hero */
.showcase-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--ink-10) 1px, transparent 1px);
  background-size: 22px 22px;
  opacity: 0.6;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(70% 60% at 50% 30%, #000, transparent);
  mask-image: radial-gradient(70% 60% at 50% 30%, #000, transparent);
}
.hero-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
  position: relative;
}
.brand-mark {
  font-size: 20px;
  font-weight: 300;
  color: var(--ink-100);
}
.brand-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ink-100);
}
.hero-title {
  font-size: clamp(34px, 5.5vw, 58px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.04;
  color: var(--ink-100);
  margin: 0 0 16px;
  position: relative;
}
.hero-title-accent {
  color: var(--ink-40);
  font-weight: 300;
}
.hero-sub {
  font-size: 16px;
  color: var(--ink-50);
  font-weight: 400;
  margin: 0 auto 36px;
  max-width: 480px;
  line-height: 1.55;
  position: relative;
}

/* Hero intent bar */
.hero-intent {
  max-width: 560px;
  margin: 0 auto 28px;
  position: relative;
}
.hero-intent .inline-intent-bar {
  padding: 8px 8px 8px 16px;
  border-radius: 14px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.06);
  border-color: var(--ink-15);
}
.hero-intent .inline-intent-bar:focus-within {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
  border-color: var(--ink-100);
}
.hero-intent .inline-intent-input {
  font-size: 15px;
}

/* Proof pills */
.hero-proof {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  position: relative;
}
.proof-pill {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--ink-40);
  padding: 5px 12px;
  border: 1px solid var(--ink-12);
  border-radius: 999px;
  background: var(--paper-10);
}
.proof-dot {
  color: var(--ink-20);
  font-size: 12px;
}

/* ── Grid ── */
.demo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  padding: 0 40px 64px;
  max-width: 1200px;
  margin: 0 auto;
}

/* ── Card ── */
.demo-card {
  position: relative;
  border-radius: 14px;
  border: 1px solid var(--ink-12);
  background: var(--paper-10);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1),
              border-color 0.25s,
              box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
  outline: none;
  animation: card-in 0.5s both;
  animation-delay: var(--card-delay);
}
@keyframes card-in {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.demo-card:hover,
.demo-card:focus,
.demo-card.focused {
  border-color: var(--ink-100);
  transform: translateY(-4px);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.06);
}

/* Number */
.card-number {
  position: absolute;
  top: 14px;
  left: 16px;
  font-size: 10px;
  font-weight: 700;
  font-family: monospace;
  color: var(--ink-25);
  letter-spacing: 0.1em;
  z-index: 3;
  transition: color 0.25s;
}
.demo-card:hover .card-number {
  color: var(--ink-100);
}

/* ── Preview ── */
.card-preview {
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--paper-20);
  border-bottom: 1px solid var(--ink-10);
  overflow: hidden;
}
.mini-page {
  width: 100%;
  height: 100%;
  padding: 24px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Hero block in mini */
.mini-hero-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 12px;
}
.mini-hero-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  width: 100%;
}
.mini-line {
  border-radius: 2px;
  background: var(--ink-100);
}
.mini-line-lg {
  height: 8px;
  opacity: 0.85;
}
.mini-line-sm {
  height: 5px;
  opacity: 0.35;
}
.mini-line-xs {
  height: 4px;
  opacity: 0.25;
}
.mini-line-fade {
  opacity: 0.12;
}
.mini-hero-cta {
  width: 48%;
  height: 18px;
  border-radius: 4px;
  background: var(--ink-100);
  opacity: 0.7;
  margin-top: 4px;
}

/* ── Archetype-specific mini compositions ── */

/* SaaS feature grid */
.mini-feature-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.mini-feature {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px;
  border-radius: 5px;
  background: var(--paper-10);
  border: 1px solid var(--ink-8);
}
.mini-feature-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--ink-100);
  opacity: 0.5;
}
.mini-feature-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

/* Restaurant menu rows */
.mini-menu {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mini-menu-row {
  display: flex;
  align-items: center;
  gap: 4px;
}
.mini-menu-dots {
  flex: 1;
  border-bottom: 1.5px dotted var(--ink-20);
  margin: 0 2px;
  min-width: 12px;
}
.mini-menu-price {
  width: 18px;
  height: 4px;
  border-radius: 2px;
  background: var(--ink-100);
  opacity: 0.4;
}

/* E-commerce product grid */
.mini-product-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.mini-product {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.mini-product-thumb {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 6px;
  background:
    repeating-linear-gradient(45deg, var(--ink-8), var(--ink-8) 4px, var(--ink-10) 4px, var(--ink-10) 8px);
}

/* Portfolio project list */
.mini-project-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  justify-content: center;
}
.mini-project-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 0;
  border-bottom: 1px solid var(--ink-8);
}
.mini-project-year {
  width: 22px;
  height: 4px;
  border-radius: 2px;
  background: var(--ink-100);
  opacity: 0.18;
}

/* Event speaker grid */
.mini-speaker-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 7px;
}
.mini-speaker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}
.mini-speaker-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--ink-15);
}

/* Fitness schedule rows */
.mini-schedule {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mini-schedule-row {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 6px;
  border-radius: 4px;
  background: var(--paper-10);
  border: 1px solid var(--ink-8);
}
.mini-schedule-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ink-100);
  opacity: 0.35;
  flex-shrink: 0;
}
.mini-schedule-time {
  width: 28px;
  height: 4px;
  border-radius: 2px;
  background: var(--ink-100);
  opacity: 0.25;
  margin-left: auto;
  flex-shrink: 0;
}

/* ── Overlay ── */
.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.25s;
  border-radius: 14px 14px 0 0;
  z-index: 2;
}
.demo-card:hover .card-overlay,
.demo-card:focus .card-overlay {
  opacity: 1;
}
.card-cta {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-100);
  padding: 10px 22px;
  border: 1px solid var(--ink-100);
  border-radius: 8px;
  letter-spacing: -0.01em;
}

/* ── Meta ── */
.card-meta {
  padding: 16px 18px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.card-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-100);
  letter-spacing: -0.01em;
}
.card-archetype {
  font-size: 10px;
  font-weight: 600;
  color: var(--ink-35);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  flex-shrink: 0;
}

/* ── Footer ── */
.showcase-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 32px 40px 56px;
  font-size: 11px;
  color: var(--ink-25);
  font-weight: 500;
  letter-spacing: 0.02em;
}
.dot {
  color: var(--ink-15);
}

/* ── Responsive ── */
@media (max-width: 900px) {
  .demo-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    padding: 0 24px 48px;
  }
  .showcase-hero {
    padding: 64px 24px 48px;
  }
}
@media (max-width: 560px) {
  .demo-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 0 16px 32px;
  }
  .showcase-hero {
    padding: 48px 16px 36px;
  }
  .hero-title {
    font-size: 32px;
  }
  .hero-sub {
    font-size: 15px;
    margin-bottom: 28px;
  }
  .hero-proof {
    gap: 6px;
  }
  .proof-pill {
    font-size: 10px;
    padding: 4px 10px;
  }
}
</style>
