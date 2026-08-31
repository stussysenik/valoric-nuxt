<script setup lang="ts">
import {
  type App,
  type ChildEntry,
  NodeKind,
  type NodeKindData,
} from '@valoric/kernel/ir';
import { fold, type Rt } from '@valoric/kernel/runtime';
import { computed, onMounted, ref, watch } from 'vue';
import { buildIR, type ParsedIntent, parseIntent } from '../lib/pipeline';
import ValoricNode from './ValoricNode.vue';

const props = defineProps<{
  intent: string;
}>();

const emit = defineEmits<{
  [key: string]: any;
}>();

// Pipeline stages
const STAGES = [
  { id: 'input', label: 'Intent', icon: '⌘', desc: 'Natural language input' },
  { id: 'parse', label: 'Parse', icon: '⧉', desc: 'Archetype + entities' },
  { id: 'ir', label: 'IR', icon: '◇', desc: 'Typed document model' },
  { id: 'fold', label: 'Fold', icon: '⊞', desc: 'Evaluate + resolve' },
  { id: 'render', label: 'Render', icon: '◉', desc: 'Live page output' },
] as const;

const activeStage = ref(0);
const isAnimating = ref(false);
const autoPlayDone = ref(false);

// Auto-play on mount if intent is present
onMounted(() => {
  if (props.intent.trim() && !autoPlayDone.value) {
    setTimeout(() => playFullPipeline(), 400);
  }
});

// Re-play when intent changes
watch(
  () => props.intent,
  () => {
    autoPlayDone.value = false;
    if (props.intent.trim()) {
      setTimeout(() => playFullPipeline(), 200);
    }
  },
);

// Stage 1: Raw input
const rawInput = computed(() => props.intent);

// Stage 2: Parse — extract intent
const parsed = computed((): ParsedIntent | null => {
  if (!props.intent.trim()) return null;
  return parseIntent(props.intent);
});

// Stage 3: IR — the typed substrate
const irApp = computed((): App | null => {
  if (!parsed.value) return null;
  return buildIR(parsed.value);
});

// Stage 4: Fold — evaluate
const rtResult = computed((): Rt | null => {
  if (!irApp.value) return null;
  return fold(irApp.value);
});

// Stage 5: Render stats
const renderStats = computed(() => {
  if (!irApp.value || !rtResult.value) return null;
  let nodeCount = 0;
  function count(k: NodeKindData) {
    nodeCount++;
    for (const c of kidsOf(k)) count(c.k);
  }
  count(irApp.value.root.k);
  return {
    nodes: nodeCount,
    cells: irApp.value.cells.length,
    edges: irApp.value.edges.length,
    slots: Object.keys(rtResult.value.slots).length,
  };
});

function kidsOf(k: NodeKindData): ChildEntry[] {
  if ('kids' in k) return k.kids;
  return [];
}

// Navigate stages
function nextStage() {
  if (activeStage.value < STAGES.length - 1) {
    activeStage.value++;
  }
}

function prevStage() {
  if (activeStage.value > 0) {
    activeStage.value--;
  }
}

function goToStage(i: number) {
  activeStage.value = i;
}

// Auto-advance animation
function playFullPipeline() {
  if (isAnimating.value || !props.intent.trim()) return;
  isAnimating.value = true;
  autoPlayDone.value = false;
  activeStage.value = 0;
  let step = 0;
  const interval = setInterval(() => {
    step++;
    activeStage.value = step;
    if (step >= STAGES.length - 1) {
      clearInterval(interval);
      isAnimating.value = false;
      autoPlayDone.value = true;
    }
  }, 700);
}

// IR tree display helper
function irTreeSummary(app: App): string {
  const lines: string[] = [];
  function walk(k: NodeKindData, depth: number) {
    const indent = '  '.repeat(depth);
    const kind = NodeKind[k.kind];
    if (k.kind === NodeKind.NText) {
      lines.push(
        `${indent}${kind}("${k.content.slice(0, 30)}${k.content.length > 30 ? '…' : ''}")`,
      );
    } else if (k.kind === NodeKind.NButton) {
      lines.push(`${indent}${kind}("${k.label}")`);
    } else if (k.kind === NodeKind.NStack) {
      lines.push(
        `${indent}${kind}(${k.dir === 0 ? 'H' : 'V'}, [${k.kids.length}])`,
      );
    } else if (k.kind === NodeKind.NGrid) {
      lines.push(`${indent}${kind}(${k.c + 1}cols, [${k.kids.length}])`);
    } else if (k.kind === NodeKind.NEach) {
      lines.push(`${indent}${kind}(src:${k.src}, [${k.kids.length}])`);
    } else {
      lines.push(`${indent}${kind}`);
    }
    for (const c of kidsOf(k)) walk(c.k, depth + 1);
  }
  walk(app.root.k, 0);
  return lines.join('\n');
}

// Cell display
function cellSummary(app: App): string {
  return app.cells
    .map((c) => {
      if (c.init && 'items' in c.init) {
        return `${c.id}: List<${c.init.items.length}>`;
      }
      return `${c.id}: ${c.ty.kind}`;
    })
    .join('\n');
}

// Edge display
function edgeSummary(app: App): string {
  return app.edges
    .map((e) => {
      const src =
        e.src.kind === 0 ? `cell:${e.src.id}` : `field:${(e.src as any).name}`;
      return `${src} → ${e.dst}`;
    })
    .join('\n');
}

// Slot resolution display
function slotSummary(rt: Rt): string {
  const lines: string[] = [];
  for (const [nodeId, slots] of Object.entries(rt.slots)) {
    for (const [slot, val] of Object.entries(slots)) {
      lines.push(
        `${nodeId}.${slot} = "${val.slice(0, 40)}${val.length > 40 ? '…' : ''}"`,
      );
    }
  }
  return lines.join('\n');
}
</script>

<template>
  <div class="pipeline">
    <!-- Stage navigation -->
    <nav class="pipeline-nav">
      <button
        v-for="(stage, i) in STAGES"
        :key="stage.id"
        class="pipeline-step"
        :class="{ 'step-active': activeStage === i, 'step-done': activeStage > i }"
        @click="goToStage(i)"
      >
        <span class="step-icon">{{ stage.icon }}</span>
        <span class="step-label">{{ stage.label }}</span>
        <span v-if="i < STAGES.length - 1" class="step-connector"></span>
      </button>
    </nav>

    <!-- Play button -->
    <button class="pipeline-play" @click="playFullPipeline" :disabled="isAnimating || !intent.trim()">
      {{ isAnimating ? '···' : '▶ Run pipeline' }}
    </button>

    <!-- Stage content -->
    <div class="pipeline-content">
      <Transition name="stage-fade" mode="out-in">
      <!-- Stage 0: Input -->
      <div v-if="activeStage === 0" class="stage-panel">
        <div class="stage-header">
          <h3>Raw Intent</h3>
          <p class="stage-desc">Natural language input — what the user types.</p>
        </div>
        <pre class="stage-code">{{ rawInput || '—' }}</pre>
      </div>

      <!-- Stage 1: Parse -->
      <div v-else-if="activeStage === 1" class="stage-panel">
        <div class="stage-header">
          <h3>Parsed Intent</h3>
          <p class="stage-desc">Archetype detection + entity extraction. Rule-based, deterministic, zero LLM cost.</p>
        </div>
        <pre v-if="parsed" class="stage-code">{{ JSON.stringify(parsed, null, 2) }}</pre>
        <div v-else class="stage-empty">Enter intent to parse</div>
      </div>

      <!-- Stage 2: IR -->
      <div v-else-if="activeStage === 2 && irApp" class="stage-panel">
        <div class="stage-header">
          <h3>Intermediate Representation</h3>
          <p class="stage-desc">Typed document model. Cells (data), Edges (wiring), Nodes (tree). The substrate.</p>
        </div>
        <div class="ir-sections">
          <div class="ir-section">
            <h4>Tree</h4>
            <pre class="stage-code stage-code-sm">{{ irTreeSummary(irApp) }}</pre>
          </div>
          <div class="ir-section">
            <h4>Cells</h4>
            <pre class="stage-code stage-code-sm">{{ cellSummary(irApp) }}</pre>
          </div>
          <div class="ir-section">
            <h4>Edges</h4>
            <pre class="stage-code stage-code-sm">{{ edgeSummary(irApp) }}</pre>
          </div>
        </div>
      </div>

      <!-- Stage 3: Fold -->
      <div v-else-if="activeStage === 3 && rtResult" class="stage-panel">
        <div class="stage-header">
          <h3>Runtime Snapshot</h3>
          <p class="stage-desc">Evaluate IR → resolve edges → instantiate repeaters → slot values. Pure function: fold(App) → Rt.</p>
        </div>
        <div class="ir-sections">
          <div class="ir-section">
            <h4>Cells</h4>
            <pre class="stage-code stage-code-sm">{{ JSON.stringify(rtResult.cells, null, 2) }}</pre>
          </div>
          <div class="ir-section">
            <h4>Resolved Slots</h4>
            <pre class="stage-code stage-code-sm">{{ slotSummary(rtResult) }}</pre>
          </div>
        </div>
      </div>

      <!-- Stage 4: Render -->
      <div v-else-if="activeStage === 4 && renderStats" class="stage-panel">
        <div class="stage-header">
          <h3>Render Output</h3>
          <p class="stage-desc">IR + Rt → Vue components. Each node kind maps to a render function. Style → utility classes.</p>
        </div>
        <div class="render-stats">
          <div class="stat">
            <span class="stat-num">{{ renderStats.nodes }}</span>
            <span class="stat-label">nodes</span>
          </div>
          <div class="stat">
            <span class="stat-num">{{ renderStats.cells }}</span>
            <span class="stat-label">cells</span>
          </div>
          <div class="stat">
            <span class="stat-num">{{ renderStats.edges }}</span>
            <span class="stat-label">edges</span>
          </div>
          <div class="stat">
            <span class="stat-num">{{ renderStats.slots }}</span>
            <span class="stat-label">slots</span>
          </div>
        </div>
        <!-- Mini render preview -->
        <div class="render-mini-preview" v-if="irApp && rtResult">
          <div class="mini-preview-scroll">
            <ValoricNode :node="irApp.root" :rt="rtResult" :edit-mode="false" :selected-id="null" :hovered-id="null" :node-id="irApp.root.id" />
          </div>
        </div>
        <p class="render-note">
          The page you see is the output of this pipeline. Every element is a typed node in the IR.
          Edit anything — the change propagates back through the same substrate.
        </p>
      </div>
      </Transition>
    </div>

    <!-- Navigation -->
    <div class="pipeline-controls">
      <button class="ctrl-btn" @click="prevStage" :disabled="activeStage === 0">← Prev</button>
      <span class="ctrl-indicator">{{ activeStage + 1 }} / {{ STAGES.length }}</span>
      <button class="ctrl-btn" @click="nextStage" :disabled="activeStage === STAGES.length - 1">Next →</button>
    </div>
  </div>
</template>

<style scoped>
.pipeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ── Navigation ── */
.pipeline-nav {
  display: flex;
  align-items: center;
  gap: 0;
  position: relative;
}
.pipeline-step {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-40);
  cursor: pointer;
  position: relative;
  transition: color 0.15s;
  white-space: nowrap;
}
.pipeline-step:hover {
  color: var(--ink-70);
}
.step-active {
  color: var(--ink-100);
}
.step-done {
  color: var(--accent);
}
.step-icon {
  font-size: 14px;
}
.step-label {
  letter-spacing: -0.01em;
}
.step-connector {
  position: absolute;
  right: -12px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 1px;
  background: var(--ink-15);
  pointer-events: none;
}

/* ── Play button ── */
.pipeline-play {
  align-self: flex-start;
  background: var(--ink-100);
  color: var(--paper-10);
  border: none;
  padding: 8px 18px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
}
.pipeline-play:hover:not(:disabled) {
  opacity: 0.85;
}
.pipeline-play:disabled {
  opacity: 0.4;
  cursor: default;
}

/* ── Content ── */
.pipeline-content {
  min-height: 280px;
  border: 1px solid var(--ink-12);
  border-radius: 12px;
  background: var(--paper-20);
  overflow: hidden;
}
.stage-panel {
  padding: 20px;
}
.stage-header {
  margin-bottom: 14px;
}
.stage-header h3 {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-100);
  margin: 0 0 4px;
  letter-spacing: -0.01em;
}
.stage-desc {
  font-size: 12px;
  color: var(--ink-50);
  margin: 0;
  line-height: 1.5;
}
.stage-code {
  font-family: ui-monospace, "SF Mono", "Cascadia Code", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ink-80);
  background: var(--paper-10);
  border: 1px solid var(--ink-10);
  border-radius: 8px;
  padding: 14px 16px;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  overflow-x: auto;
}
.stage-code-sm {
  font-size: 11px;
  padding: 10px 12px;
  max-height: 200px;
  overflow-y: auto;
}
.stage-empty {
  font-size: 13px;
  color: var(--ink-40);
  text-align: center;
  padding: 40px 20px;
}

/* ── IR sections ── */
.ir-sections {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ir-section h4 {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-40);
  margin: 0 0 6px;
}

/* ── Mini render preview ── */
.render-mini-preview {
  margin-bottom: 16px;
  border: 1px solid var(--ink-10);
  border-radius: 8px;
  overflow: hidden;
  background: var(--paper-10);
}
.mini-preview-scroll {
  max-height: 240px;
  overflow-y: auto;
  padding: 16px;
  font-size: 11px;
  transform: scale(0.7);
  transform-origin: top left;
  width: 142.86%;
  height: calc(240px / 0.7);
}

/* ── Render stats ── */
.render-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}
.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.stat-num {
  font-size: 28px;
  font-weight: 800;
  color: var(--ink-100);
  letter-spacing: -0.03em;
  line-height: 1;
}
.stat-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-40);
}
.render-note {
  font-size: 12px;
  color: var(--ink-50);
  line-height: 1.6;
  margin: 0;
  padding: 12px 14px;
  background: var(--paper-10);
  border-radius: 8px;
  border-left: 3px solid var(--accent);
}

/* ── Controls ── */
.pipeline-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.ctrl-btn {
  background: var(--paper-10);
  border: 1px solid var(--ink-15);
  padding: 6px 14px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-60);
  cursor: pointer;
  transition: all 0.12s;
}
.ctrl-btn:hover:not(:disabled) {
  border-color: var(--ink-100);
  color: var(--ink-100);
}
.ctrl-btn:disabled {
  opacity: 0.3;
  cursor: default;
}
.ctrl-indicator {
  font-size: 11px;
  font-family: ui-monospace, monospace;
  color: var(--ink-40);
  letter-spacing: 0.05em;
}

/* ── Stage transitions ── */
.stage-fade-enter-active,
.stage-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.stage-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.stage-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
