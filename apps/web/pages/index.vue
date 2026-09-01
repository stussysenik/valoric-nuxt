<template>
  <div class="landing">
    <!-- ── Hero ── -->
    <header class="landing-hero">
      <div class="hero-brand">
        <span class="brand-mark">◇</span>
        <span class="brand-name">Valoric</span>
      </div>
      <h1 class="hero-title">
        Type a sentence.<br />
        <span class="hero-title-accent">Get a page. Every pixel intentional.</span>
      </h1>
      <p class="hero-sub">
        Describe the page you need. A typed compiler turns intent into a
        structured document model, evaluates it, and renders a live page —
        or exports static HTML with zero runtime.
      </p>

      <!-- CTA to enter the product -->
      <div class="hero-cta-group">
        <NuxtLink to="/cms" class="hero-cta">
          <span class="cta-label">Enter the CMS</span>
          <span class="cta-arrow">→</span>
        </NuxtLink>
        <NuxtLink to="/apps" class="hero-cta hero-cta-secondary">
          <span class="cta-label">View Generated Apps</span>
          <span class="cta-arrow">→</span>
        </NuxtLink>
      </div>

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

    <!-- ── Separator ── -->
    <div class="section-divider">
      <span class="divider-line"></span>
      <span class="divider-label">or explore first</span>
      <span class="divider-line"></span>
    </div>

    <!-- ── Pipeline Visualization ── -->
    <section class="landing-section">
      <div class="section-header">
        <h2 class="section-title">The Pipeline</h2>
        <p class="section-sub">
          Five stages from sentence to page. Deterministic. No LLM required.
        </p>
      </div>
      <div class="pipeline-container">
        <PipelineVisualization :intent="pipelineIntent" />
      </div>
    </section>

    <!-- ── Featured Demo ── -->
    <section class="landing-section">
      <div class="section-header">
        <h2 class="section-title">Featured Demo</h2>
        <p class="section-sub">
          Axiom — a reference page where every pixel earns its place.
        </p>
      </div>
      <NuxtLink to="/cms?demo=axiom" class="demo-card">
        <div class="demo-preview">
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
            <span class="card-cta">Open in CMS →</span>
          </div>
        </div>
        <div class="demo-meta">
          <span class="demo-name">Axiom</span>
          <span class="demo-archetype">saas</span>
        </div>
      </NuxtLink>
    </section>

    <!-- ── All Demos ── -->
    <section class="landing-section">
      <div class="section-header">
        <h2 class="section-title">All Demos</h2>
        <p class="section-sub">Click any to open it in the CMS and start editing.</p>
      </div>
      <div class="demo-grid">
        <NuxtLink
          v-for="demo in demos"
          :key="demo.id"
          :to="`/cms?demo=${demo.id}`"
          class="demo-card demo-card-sm"
        >
          <div class="demo-preview demo-preview-sm">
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
          <div class="demo-meta">
            <span class="demo-name">{{ demo.name }}</span>
            <span class="demo-archetype">{{ demo.archetype }}</span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- ── Footer ── -->
    <footer class="landing-footer">
      <span>Generative web builder</span>
      <span class="dot">·</span>
      <span>Intent → IR → page</span>
      <span class="dot">·</span>
      <span>Open substrate</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { demos } from '@valoric/kernel/demos';
import { ref } from 'vue';
import PipelineVisualization from '../components/PipelineVisualization.vue';

const pipelineIntent = ref(
  'a product studio called Axiom with typed IR, compile-time fold, edge wiring, role semantics',
);
</script>

<style scoped>
/* ── Landing page ── */
.landing {
  min-height: 100vh;
  background: var(--paper-10);
}

/* ── Hero ── */
.landing-hero {
  padding: 80px 40px 56px;
  text-align: center;
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--ink-10);
}
.landing-hero::before {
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
.brand-mark { font-size: 20px; font-weight: 300; color: var(--ink-100); }
.brand-name { font-size: 20px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink-100); }
.hero-title {
  font-size: clamp(32px, 5vw, 52px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.04;
  color: var(--ink-100);
  margin: 0 0 14px;
  position: relative;
}
.hero-title-accent { color: var(--ink-40); font-weight: 300; }
.hero-sub {
  font-size: 15px;
  color: var(--ink-50);
  font-weight: 400;
  margin: 0 auto 32px;
  max-width: 460px;
  line-height: 1.55;
  position: relative;
}

/* ── CTA buttons ── */
.hero-cta-group {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 28px;
  position: relative;
}
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: var(--ink-100);
  color: var(--paper-10);
  padding: 14px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}
.hero-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}
.hero-cta-secondary {
  background: var(--paper-10);
  color: var(--ink-100);
  border: 1px solid var(--ink-20);
  box-shadow: none;
}
.hero-cta-secondary:hover {
  border-color: var(--ink-100);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}
.cta-arrow { font-size: 16px; transition: transform 0.15s; }
.hero-cta:hover .cta-arrow { transform: translateX(3px); }

/* ── Proof pills ── */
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
.proof-dot { color: var(--ink-20); font-size: 12px; }

/* ── Divider ── */
.section-divider {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 40px;
  margin: 48px auto;
  max-width: 600px;
}
.divider-line { flex: 1; height: 1px; background: var(--ink-12); }
.divider-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-35); white-space: nowrap; }

/* ── Sections ── */
.landing-section {
  padding: 0 40px 56px;
  max-width: 800px;
  margin: 0 auto;
}
.section-header { text-align: center; margin-bottom: 28px; }
.section-title { font-size: 22px; font-weight: 800; letter-spacing: -0.03em; color: var(--ink-100); margin: 0 0 6px; }
.section-sub { font-size: 13px; color: var(--ink-50); margin: 0; max-width: 440px; margin: 0 auto; line-height: 1.5; }

.pipeline-container { max-width: 700px; margin: 0 auto; }

/* ── Demo cards ── */
.demo-card {
  display: block;
  border-radius: 14px;
  border: 1px solid var(--ink-12);
  background: var(--paper-10);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
  text-decoration: none;
}
.demo-card:hover {
  border-color: var(--ink-100);
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.06);
}
.demo-preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--paper-20);
  border-bottom: 1px solid var(--ink-10);
  overflow: hidden;
}
.demo-preview-sm { aspect-ratio: 4 / 3; }
.demo-meta {
  padding: 18px 22px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.demo-name { font-size: 16px; font-weight: 700; color: var(--ink-100); letter-spacing: -0.01em; }
.demo-archetype { font-size: 10px; font-weight: 600; color: var(--ink-35); text-transform: uppercase; letter-spacing: 0.06em; }

.demo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.demo-card-sm .demo-meta { padding: 12px 14px; }
.demo-card-sm .demo-name { font-size: 13px; }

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
.demo-card:hover .card-overlay { opacity: 1; }
.card-cta {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-100);
  padding: 10px 22px;
  border: 1px solid var(--ink-100);
  border-radius: 8px;
  letter-spacing: -0.01em;
}

/* ── Mini page ── */
.mini-page { width: 100%; height: 100%; padding: 24px 20px 20px; display: flex; flex-direction: column; gap: 14px; }
.mini-page-sm { padding: 16px 14px; gap: 10px; }
.mini-hero-block { display: flex; flex-direction: column; align-items: center; gap: 10px; padding-top: 12px; }
.mini-line { border-radius: 2px; background: var(--ink-100); }
.mini-line-lg { height: 8px; opacity: 0.85; }
.mini-line-sm { height: 5px; opacity: 0.35; }
.mini-line-xs { height: 4px; opacity: 0.25; }
.mini-line-fade { opacity: 0.12; }
.mini-hero-cta { width: 48%; height: 18px; border-radius: 4px; background: var(--ink-100); opacity: 0.7; margin-top: 4px; }
.mini-feature-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.mini-feature { display: flex; flex-direction: column; gap: 5px; padding: 7px; border-radius: 5px; background: var(--paper-10); border: 1px solid var(--ink-8); }
.mini-feature-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--ink-100); opacity: 0.5; }
.mini-feature-text { display: flex; flex-direction: column; gap: 3px; }
.mini-archive-items { flex: 1; display: flex; flex-direction: column; gap: 6px; justify-content: center; padding-top: 8px; }

/* ── Footer ── */
.landing-footer {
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
.dot { color: var(--ink-15); }

/* ── Responsive ── */
@media (max-width: 700px) {
  .landing-hero { padding: 56px 20px 40px; }
  .landing-section { padding-left: 20px; padding-right: 20px; }
  .demo-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .hero-cta-group { flex-direction: column; align-items: center; }
}
@media (max-width: 440px) {
  .demo-grid { grid-template-columns: 1fr; }
}
</style>
