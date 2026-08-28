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
      <h1 class="hero-title">Type a sentence. Get a page.</h1>
      <p class="hero-sub">Six demos. One substrate. Every page is a typed document.</p>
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
          <div class="mini-page">
            <!-- Miniature rendered page -->
            <div class="mini-hero-block">
              <div class="mini-hero-text">
                <div class="mini-line mini-line-lg" :style="{ width: (70 + i * 4) + '%' }"></div>
                <div class="mini-line mini-line-sm" :style="{ width: (50 + i * 3) + '%' }"></div>
              </div>
              <div class="mini-hero-cta"></div>
            </div>
            <div class="mini-section">
              <div class="mini-label"></div>
              <div class="mini-items">
                <div class="mini-item" v-for="n in (i % 3 === 0 ? 3 : 4)" :key="n">
                  <div class="mini-item-thumb"></div>
                  <div class="mini-item-text">
                    <div class="mini-line mini-line-xs"></div>
                    <div class="mini-line mini-line-xs mini-line-fade"></div>
                  </div>
                </div>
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

    <!-- Try it -->
    <section class="try-section">
      <p class="try-label">Or describe your own</p>
      <slot name="intent-bar"></slot>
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
  padding: 72px 40px 56px;
  text-align: center;
}
.hero-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}
.brand-mark {
  font-size: 22px;
  font-weight: 300;
  color: var(--ink-100);
}
.brand-name {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ink-100);
}
.hero-title {
  font-size: clamp(28px, 4vw, 44px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--ink-100);
  margin: 0 0 12px;
}
.hero-sub {
  font-size: 15px;
  color: var(--ink-50);
  font-weight: 400;
  margin: 0;
  max-width: 420px;
  margin-inline: auto;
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

/* Section in mini */
.mini-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mini-label {
  width: 32%;
  height: 5px;
  border-radius: 2px;
  background: var(--ink-100);
  opacity: 0.2;
}
.mini-items {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  flex: 1;
}
.mini-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border-radius: 4px;
  background: var(--paper-10);
  border: 1px solid var(--ink-8);
}
.mini-item-thumb {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 3px;
  background: var(--ink-15);
}
.mini-item-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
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

/* ── Try section ── */
.try-section {
  padding: 40px 40px 72px;
  text-align: center;
  max-width: 560px;
  margin: 0 auto;
}
.try-label {
  font-size: 12px;
  color: var(--ink-35);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 0 0 16px;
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
    padding: 56px 24px 40px;
  }
}
@media (max-width: 560px) {
  .demo-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 0 16px 32px;
  }
  .showcase-hero {
    padding: 40px 16px 32px;
  }
  .hero-title {
    font-size: 28px;
  }
  .try-section {
    padding: 24px 16px 48px;
  }
}
</style>
