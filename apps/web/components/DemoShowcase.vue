<script setup lang="ts">
import { axiomDemo, type DemoConfig, demos } from '@valoric/kernel/demos';
import { ref } from 'vue';
import PipelineVisualization from './PipelineVisualization.vue';

const emit = defineEmits<{
  select: [demo: DemoConfig];
}>();

// The hero demo is Axiom — the reference page that shows the full substrate
const heroDemo = axiomDemo;

// Other demos are archived (accessible but not prominent)
const archivedDemos = demos.filter((d) => d.id !== 'pulse');

// Pipeline state
const pipelineIntent = ref(
  'a product studio called Axiom with typed IR, compile-time fold, edge wiring, role semantics',
);
const showPipeline = ref(true);
const showArchived = ref(false);

function selectDemo(demo: DemoConfig) {
  emit('select', demo);
}

// Quick intent examples for the pipeline
const pipelineExamples = [
  'a product studio called Axiom with typed IR, compile-time fold, edge wiring',
  'a saas called Pulse with typed IR, edge runtime, BYOK keys, and version history',
  'a restaurant called Marios with pizza pasta salad burrata bruschetta',
  'a shop called Goods with t-shirt hoodie cap mug sticker pack',
  'a portfolio for Studio North with branding web app editorial motion',
  'a fitness studio called Move with yoga HIIT strength pilates boxing',
];
</script>

<template>
  <div class="showcase">
    <!-- ── Hero ── -->
    <header class="showcase-hero">
      <div class="hero-brand">
        <span class="brand-mark">◇</span>
        <span class="brand-name">Valoric</span>
      </div>
      <h1 class="hero-title">
        Type a sentence.<br /><span class="hero-title-accent">Get a page. Every pixel intentional.</span>
      </h1>
      <p class="hero-sub">
        Describe the page you need. A typed compiler turns intent into a
        structured document model, evaluates it, and renders a live page
        — or exports static HTML with zero runtime. The IR you see IS the code that ships.
      </p>

      <!-- Intent bar -->
      <div class="hero-intent">
        <slot name="intent-bar"></slot>
      </div>

      <NuxtLink to="/story" class="story-cta">
        <span class="story-cta-icon">▶</span>
        <span class="story-cta-text">
          <span class="story-cta-title">See how it works</span>
          <span class="story-cta-sub">A guided tour from sentence to static HTML — 6 steps, 30 seconds.</span>
        </span>
        <span class="story-cta-arrow">→</span>
      </NuxtLink>

      <div class="hero-proof">
        <span class="proof-pill">⚡ sub-second</span>
        <span class="proof-dot">·</span>
        <span class="proof-pill">typed IR</span>
        <span class="proof-dot">·</span>
        <span class="proof-pill">SSG export</span>
        <span class="proof-dot">·</span>
        <span class="proof-pill">zero runtime</span>
        <span class="proof-dot">·</span>
        <span class="proof-pill">pixel-precise</span>
      </div>
    </header>

    <!-- ── Pipeline Visualization ── -->
    <section class="pipeline-section">
      <div class="section-header">
        <h2 class="section-title">The Pipeline</h2>
        <p class="section-sub">
          Five stages from sentence to page. Deterministic. No LLM required.
        </p>
        <button class="toggle-btn" @click="showPipeline = !showPipeline">
          {{ showPipeline ? 'Hide' : 'Show' }} pipeline
        </button>
      </div>

      <Transition name="collapse">
        <div v-if="showPipeline" class="pipeline-container">
          <!-- Example selector -->
          <div class="pipeline-examples">
            <span class="examples-label">Try:</span>
            <button
              v-for="(ex, i) in pipelineExamples"
              :key="i"
              class="example-chip"
              :class="{ 'example-active': pipelineIntent === ex }"
              @click="pipelineIntent = ex"
            >
              {{ ex.length > 42 ? ex.slice(0, 42) + '…' : ex }}
            </button>
          </div>

          <!-- The interactive pipeline -->
          <PipelineVisualization :intent="pipelineIntent" />
        </div>
      </Transition>
    </section>

    <!-- ── Hero Demo: Pulse ── -->
    <section class="hero-demo-section">
      <div class="section-header">
        <h2 class="section-title">Featured Demo</h2>
        <p class="section-sub">
          Axiom — a reference page where every pixel earns its place.
          Typed IR, edge wiring, role semantics, precise alignment, SSG export.
        </p>
      </div>

      <article class="hero-demo-card" @click="selectDemo(heroDemo)">
        <div class="hero-demo-preview">
          <!-- SaaS preview: feature grid + pricing -->
          <div class="mini-page">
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
          <div class="card-overlay">
            <span class="card-cta">Open Pulse →</span>
          </div>
        </div>
        <div class="hero-demo-meta">
          <div>
            <span class="hero-demo-name">{{ heroDemo.name }}</span>
            <span class="hero-demo-archetype">{{ heroDemo.archetype }}</span>
          </div>
          <span class="hero-demo-badge">★ Hero</span>
        </div>
      </article>
    </section>

    <!-- ── Archived Demos (collapsed) ── -->
    <section class="archived-section">
      <button class="archived-toggle" @click="showArchived = !showArchived">
        <span class="archived-label">
          {{ showArchived ? '▾' : '▸' }} {{ archivedDemos.length }} archived demos
        </span>
        <span class="archived-hint">restaurant · shop · portfolio · event · fitness</span>
      </button>

      <Transition name="collapse">
        <div v-if="showArchived" class="archived-grid">
          <article
            v-for="demo in archivedDemos"
            :key="demo.id"
            class="archived-card"
            @click="selectDemo(demo)"
          >
            <div class="archived-preview">
              <div class="mini-page mini-page-sm">
                <div class="mini-hero-block">
                  <div class="mini-line mini-line-lg" style="width:50%"></div>
                  <div class="mini-line mini-line-sm" style="width:60%"></div>
                </div>
                <div class="mini-archive-items">
                  <div class="mini-line mini-line-xs" v-for="n in 3" :key="n"></div>
                </div>
              </div>
            </div>
            <div class="archived-meta">
              <span class="archived-name">{{ demo.name }}</span>
              <span class="archived-archetype">{{ demo.archetype }}</span>
            </div>
          </article>
        </div>
      </Transition>
    </section>

    <!-- ── Footer ── -->
    <footer class="showcase-footer">
      <span>Generative web builder</span>
      <span class="dot">·</span>
      <span>Intent → IR → page</span>
      <span class="dot">·</span>
      <span>Open substrate</span>
    </footer>
  </div>
</template>

<style scoped>
/* ─────────────────────────────────────────────
   SHOWCASE — editorial, dense, monochrome
   ───────────────────────────────────────────── */
.showcase {
  min-height: 100vh;
  overflow-y: auto;
  scroll-behavior: smooth;
  background: var(--paper-10);
}

/* ── Hero ── */
.showcase-hero {
  padding: 80px 40px 56px;
  text-align: center;
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--ink-10);
}
.showcase-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--ink-10) 1px, transparent 1px);
  background-size: 22px 22px;
  opacity: 0.5;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(70% 60% at 50% 30%, #000, transparent);
  mask-image: radial-gradient(70% 60% at 50% 30%, #000, transparent);
}
.hero-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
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
  font-size: clamp(32px, 5vw, 52px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.04;
  color: var(--ink-100);
  margin: 0 0 14px;
  position: relative;
}
.hero-title-accent {
  color: var(--ink-40);
  font-weight: 300;
}
.hero-sub {
  font-size: 15px;
  color: var(--ink-50);
  font-weight: 400;
  margin: 0 auto 32px;
  max-width: 460px;
  line-height: 1.55;
  position: relative;
}

/* Hero intent bar */
.hero-intent {
  max-width: 560px;
  margin: 0 auto 24px;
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

/* ── Section headers ── */
.section-header {
  text-align: center;
  margin-bottom: 28px;
}
.section-title {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--ink-100);
  margin: 0 0 6px;
}
.section-sub {
  font-size: 13px;
  color: var(--ink-50);
  margin: 0 auto 16px;
  max-width: 440px;
  line-height: 1.5;
}
.toggle-btn {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-50);
  background: none;
  border: 1px solid var(--ink-15);
  padding: 5px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.12s;
}
.toggle-btn:hover {
  color: var(--ink-100);
  border-color: var(--ink-100);
}

/* ── Pipeline section ── */
.pipeline-section {
  padding: 56px 40px;
  max-width: 800px;
  margin: 0 auto;
}
.pipeline-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pipeline-examples {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.examples-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-40);
  margin-right: 4px;
}
.example-chip {
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-60);
  background: var(--paper-10);
  border: 1px solid var(--ink-12);
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.12s;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.example-chip:hover {
  border-color: var(--ink-100);
  color: var(--ink-100);
}
.example-active {
  background: var(--ink-100);
  color: var(--paper-10);
  border-color: var(--ink-100);
}

/* ── Hero demo section ── */
.hero-demo-section {
  padding: 0 40px 56px;
  max-width: 800px;
  margin: 0 auto;
}
.hero-demo-card {
  border-radius: 14px;
  border: 1px solid var(--ink-12);
  background: var(--paper-10);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1),
              border-color 0.25s,
              box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.hero-demo-card:hover {
  border-color: var(--ink-100);
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.06);
}
.hero-demo-preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--paper-20);
  border-bottom: 1px solid var(--ink-10);
  overflow: hidden;
}
.hero-demo-meta {
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.hero-demo-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink-100);
  letter-spacing: -0.01em;
  margin-right: 10px;
}
.hero-demo-archetype {
  font-size: 10px;
  font-weight: 600;
  color: var(--ink-35);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.hero-demo-badge {
  font-size: 10px;
  font-weight: 700;
  color: var(--accent);
  padding: 3px 8px;
  border: 1px solid var(--accent);
  border-radius: 4px;
  letter-spacing: 0.04em;
}

/* ── Archived section ── */
.archived-section {
  padding: 0 40px 48px;
  max-width: 800px;
  margin: 0 auto;
}
.archived-toggle {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 12px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid var(--ink-10);
  border-bottom: 1px solid var(--ink-10);
}
.archived-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-40);
}
.archived-hint {
  font-size: 11px;
  color: var(--ink-30);
}
.archived-toggle:hover .archived-label {
  color: var(--ink-70);
}
.archived-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  padding: 20px 0;
}
.archived-card {
  border-radius: 10px;
  border: 1px solid var(--ink-10);
  background: var(--paper-10);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}
.archived-card:hover {
  border-color: var(--ink-100);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
}
.archived-preview {
  aspect-ratio: 4 / 3;
  background: var(--paper-20);
  overflow: hidden;
}
.archived-meta {
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.archived-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-80);
}
.archived-archetype {
  font-size: 9px;
  font-weight: 600;
  color: var(--ink-30);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* ── Mini page (shared preview styles) ── */
.mini-page {
  width: 100%;
  height: 100%;
  padding: 24px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.mini-page-sm {
  padding: 16px 14px;
  gap: 10px;
}
.mini-hero-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 12px;
}
.mini-line {
  border-radius: 2px;
  background: var(--ink-100);
}
.mini-line-lg { height: 8px; opacity: 0.85; }
.mini-line-sm { height: 5px; opacity: 0.35; }
.mini-line-xs { height: 4px; opacity: 0.25; }
.mini-line-fade { opacity: 0.12; }
.mini-hero-cta {
  width: 48%;
  height: 18px;
  border-radius: 4px;
  background: var(--ink-100);
  opacity: 0.7;
  margin-top: 4px;
}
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
.mini-archive-items {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
  padding-top: 8px;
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
  z-index: 2;
}
.hero-demo-card:hover .card-overlay {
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

/* ── Footer ── */
.showcase-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 28px 40px 48px;
  font-size: 11px;
  color: var(--ink-25);
  font-weight: 500;
  letter-spacing: 0.02em;
}
.dot {
  color: var(--ink-15);
}

/* ── Transitions ── */
.collapse-enter-active,
.collapse-leave-active {
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  max-height: 1200px;
  overflow: hidden;
}
.collapse-enter-from,
.collapse-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}

/* ── Responsive ── */
@media (max-width: 700px) {
  .showcase-hero {
    padding: 56px 20px 40px;
  }
  .pipeline-section,
  .hero-demo-section,
  .archived-section {
    padding-left: 20px;
    padding-right: 20px;
  }
  .archived-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .pipeline-examples {
    gap: 4px;
  }
  .example-chip {
    font-size: 10px;
    max-width: 150px;
  }
}
@media (max-width: 440px) {
  .archived-grid {
    grid-template-columns: 1fr;
  }
}
</style>
