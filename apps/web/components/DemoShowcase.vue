<script setup lang="ts">
import { type DemoConfig, demos } from '@valoric/kernel/demos';
import { onMounted, onUnmounted, ref } from 'vue';

const emit = defineEmits<{
  select: [demo: DemoConfig];
}>();

const hoveredId = ref<string | null>(null);
const scrolled = ref(false);

function onScroll(e: Event) {
  scrolled.value = (e.target as HTMLElement).scrollTop > 20;
}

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
  <div class="showcase" @scroll="onScroll">
    <!-- Showcase header -->
    <header class="showcase-header" :class="{ 'scrolled': scrolled }">
      <div class="showcase-brand">
        <span class="brand-mark">◇</span>
        <span class="brand-name">Valoric</span>
      </div>
      <p class="showcase-tagline">Type a sentence. Get a page.</p>
    </header>

    <!-- Demo grid -->
    <section class="demo-grid">
      <article
        v-for="(demo, i) in demos"
        :key="demo.id"
        class="demo-card"
        :class="{ 'focused': focusedIdx === i, 'hovered': hoveredId === demo.id }"
        :style="{ '--card-accent': `hsl(${i * 51 + 210}, 40%, 50%)` }"
        @mouseenter="hoveredId = demo.id"
        @mouseleave="hoveredId = null"
        @click="selectDemo(demo)"
        tabindex="0"
      >
        <span class="card-number">{{ String(i + 1).padStart(2, '0') }}</span>
        <div class="card-preview">
          <div class="card-mini-page">
            <!-- Miniature representation of the page -->
            <div class="mini-hero">
              <div class="mini-title" :style="{ width: `${60 + i * 5}%` }"></div>
              <div class="mini-sub" :style="{ width: `${40 + i * 3}%` }"></div>
            </div>
            <div class="mini-content">
              <div class="mini-block" v-for="n in 3" :key="n" :style="{ width: `${70 - n * 15 + i * 5}%` }"></div>
            </div>
          </div>
        </div>
        <div class="card-meta">
          <div class="card-top">
            <span class="card-name">{{ demo.name }}</span>
            <span class="card-archetype">{{ demo.archetype }}</span>
          </div>
          <p class="card-desc">{{ demo.description }}</p>
        </div>
        <div class="card-overlay">
          <span class="card-cta">View demo →</span>
        </div>
      </article>
    </section>

    <!-- Try it yourself -->
    <section class="try-section">
      <p class="try-label">Or type your own</p>
      <slot name="intent-bar"></slot>
    </section>

    <!-- Footer -->
    <footer class="showcase-footer">
      <span>Generative web builder</span>
      <span class="footer-dot">·</span>
      <span>Typed IR substrate</span>
      <span class="footer-dot">·</span>
      <span>Editable output</span>
    </footer>
  </div>
</template>

<style scoped>
.showcase {
  min-height: 100vh;
  overflow-y: auto;
  scroll-behavior: smooth;
}

/* Header */
.showcase-header {
  padding: 48px 32px 32px;
  text-align: center;
  transition: padding 0.2s;
}
.showcase-header.scrolled {
  padding: 24px 32px;
}
.showcase-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 8px;
}
.brand-mark {
  font-size: 20px;
  font-weight: 400;
  color: var(--ink-100);
}
.brand-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ink-100);
}
.showcase-tagline {
  font-size: 14px;
  color: var(--ink-50);
  font-weight: 400;
  margin: 0;
}

/* Demo grid */
.demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  padding: 0 32px 32px;
  max-width: 1100px;
  margin: 0 auto;
}

/* Demo card */
.demo-card {
  position: relative;
  border-radius: 12px;
  border: 1px solid var(--ink-15);
  background: var(--paper-10);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;
  padding-top: 28px;
}
.demo-card:hover,
.demo-card:focus,
.demo-card.focused {
  border-color: var(--ink-100);
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.08);
}

/* Card number — prominent sequential index */
.card-number {
  position: absolute;
  top: 10px;
  left: 14px;
  font-size: 11px;
  font-weight: 700;
  font-family: monospace;
  color: var(--ink-30);
  letter-spacing: 0.08em;
  z-index: 2;
  transition: color 0.2s;
}
.demo-card:hover .card-number,
.demo-card.focused .card-number {
  color: var(--ink-100);
}

/* Mini preview */
.card-preview {
  aspect-ratio: 16 / 10;
  background: var(--paper-20);
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--ink-10);
}
.card-mini-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mini-hero {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  margin-bottom: 8px;
}
.mini-title {
  height: 8px;
  border-radius: 4px;
  background: var(--ink-100);
  opacity: 0.8;
}
.mini-sub {
  height: 5px;
  border-radius: 3px;
  background: var(--ink-40);
}
.mini-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}
.mini-block {
  height: 4px;
  border-radius: 2px;
  background: var(--ink-20);
}

/* Card meta */
.card-meta {
  padding: 16px;
}
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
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
  color: var(--ink-40);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.card-desc {
  font-size: 12px;
  color: var(--ink-50);
  margin: 0;
}

/* Card overlay */
.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
  border-radius: 12px;
}
.demo-card:hover .card-overlay,
.demo-card:focus .card-overlay {
  opacity: 1;
}
.card-cta {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-100);
  padding: 10px 20px;
  border: 1px solid var(--ink-100);
  border-radius: 8px;
}

/* Try section */
.try-section {
  padding: 24px 32px 48px;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}
.try-label {
  font-size: 12px;
  color: var(--ink-40);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0 0 12px;
}

/* Footer */
.showcase-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px 32px 48px;
  font-size: 11px;
  color: var(--ink-30);
  font-weight: 500;
}
.footer-dot {
  color: var(--ink-20);
}

/* Responsive */
@media (max-width: 680px) {
  .demo-grid {
    grid-template-columns: 1fr;
    padding: 0 16px 24px;
  }
  .showcase-header {
    padding: 32px 16px 24px;
  }
  .try-section {
    padding: 16px 16px 32px;
  }
}
</style>
