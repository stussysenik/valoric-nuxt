<script setup lang="ts">
import { type DemoConfig, demos, getDemo } from '@valoric/kernel/demos';
import {
  type App,
  type ChildEntry,
  NodeKind,
  type NodeKindData,
} from '@valoric/kernel/ir';
import { parseIntent } from '@valoric/kernel/parser';
import { fold, type Rt } from '@valoric/kernel/runtime';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import DemoShowcase from './components/DemoShowcase.vue';
import ValoricNode from './components/ValoricNode.vue';

// --- State ---
const intent = ref('');
const mode = ref<'intent' | 'url'>('intent');
const currentApp = ref<App | null>(null);
const rt = ref<Rt | null>(null);
const editMode = ref(false);
const activeDemo = ref<DemoConfig | null>(null);
const showDemo = ref(false);
const transitioning = ref(false);
const inputFocused = ref(false);

// --- Cycling placeholder (typewriter) on the landing intent bar ---
const placeholderExamples = [
  'a restaurant called Marios with pizza pasta salad',
  'a saas called Pulse with typed IR and edge runtime',
  'a shop called Goods with t-shirt hoodie cap mug',
  'a portfolio for Studio North with branding web app',
  'a fitness studio called Move with yoga HIIT strength',
  'an event called Merge 2025 with workshops talks',
];
const activePlaceholder = ref('');
let phIndex = 0;
let phChar = 0;
let phDeleting = false;
let phTimer: ReturnType<typeof setTimeout> | null = null;

function tickPlaceholder() {
  const full = placeholderExamples[phIndex];
  if (!inputFocused.value && !intent.value) {
    if (!phDeleting) {
      phChar++;
      activePlaceholder.value = full.slice(0, phChar);
      if (phChar === full.length) {
        phDeleting = true;
        phTimer = setTimeout(tickPlaceholder, 1600);
        return;
      }
    } else {
      phChar--;
      activePlaceholder.value = full.slice(0, phChar);
      if (phChar === 0) {
        phDeleting = false;
        phIndex = (phIndex + 1) % placeholderExamples.length;
      }
    }
  }
  phTimer = setTimeout(tickPlaceholder, phDeleting ? 28 : 46);
}

function startPlaceholderCycle() {
  stopPlaceholderCycle();
  phTimer = setTimeout(tickPlaceholder, 800);
}
function stopPlaceholderCycle() {
  if (phTimer) clearTimeout(phTimer);
  phTimer = null;
}

// --- Load a demo ---
function loadDemo(demo: DemoConfig) {
  transitioning.value = true;
  activeDemo.value = demo;

  // Update URL for shareability
  const url = new URL(window.location.href);
  url.searchParams.set('demo', demo.id);
  window.history.pushState({}, '', url.toString());

  // Slight delay for smooth transition
  setTimeout(() => {
    const app = demo.build();
    currentApp.value = app;
    rt.value = fold(app);
    showDemo.value = true;
    transitioning.value = false;
  }, 150);
}

// --- Back to showcase ---
function backToShowcase() {
  transitioning.value = true;

  // Clear URL param
  const url = new URL(window.location.href);
  url.searchParams.delete('demo');
  window.history.pushState({}, '', url.toString());

  setTimeout(() => {
    currentApp.value = null;
    rt.value = null;
    activeDemo.value = null;
    showDemo.value = false;
    editMode.value = false;
    transitioning.value = false;
  }, 200);
}

// --- Compile intent → App → Rt ---
function compile(input: string) {
  if (!input.trim()) return;
  try {
    const app = parseIntent(input);
    currentApp.value = app;
    rt.value = fold(app);
    activeDemo.value = null;
    showDemo.value = true;
  } catch (e) {
    console.error('compile error:', e);
  }
}

function onSubmit() {
  if (mode.value === 'intent') {
    compile(intent.value);
  } else {
    ingestUrl(intent.value);
  }
}

// --- Brownfield ingest ---
async function ingestUrl(url: string) {
  try {
    const domain = new URL(url.startsWith('http') ? url : `https://${url}`)
      .hostname;
    const name = domain.split('.')[0];
    const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
    compile(`a landing for ${capitalized} — imported from ${domain}`);
  } catch {
    compile(`a landing for ${url}`);
  }
}

// --- Toggle mode ---
function toggleMode() {
  mode.value = mode.value === 'intent' ? 'url' : 'intent';
  intent.value = '';
}

// --- Sequential navigation between demos ---
function navigateDemo(direction: 1 | -1) {
  const currentIdx = demos.findIndex((d) => d.id === activeDemo.value?.id);
  const nextIdx = currentIdx + direction;
  if (nextIdx >= 0 && nextIdx < demos.length) {
    loadDemo(demos[nextIdx]);
  }
}

function onDemoKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    navigateDemo(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    navigateDemo(-1);
  }
}

// --- Edit: update slot in Rt for live re-render ---
function onTextEdit(nodeId: string, text: string) {
  if (rt.value) {
    if (!rt.value.slots[nodeId]) rt.value.slots[nodeId] = {};
    rt.value.slots[nodeId].text = text;
  }
}

// --- Load demo from URL param on mount ---
function loadFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const demoId = params.get('demo');
  if (demoId) {
    const demo = getDemo(demoId);
    if (demo) loadDemo(demo);
  }
}

onMounted(() => {
  loadFromUrl();
  // Handle browser back/forward
  window.addEventListener('popstate', loadFromUrl);
  // Keyboard navigation in demo view
  window.addEventListener('keydown', onDemoKeydown);
  // Start cycling placeholder only when on the showcase
  if (!showDemo.value) startPlaceholderCycle();
});

onUnmounted(() => {
  window.removeEventListener('keydown', onDemoKeydown);
  stopPlaceholderCycle();
});

// --- Status ---
const statusText = computed(() => {
  if (!currentApp.value) return 'ready';
  let nodeCount = 0;
  function count(n: NodeKindData) {
    nodeCount++;
    const kids = kidsOf(n);
    for (const k of kids) count(k.k);
  }
  count(currentApp.value.root.k);
  return `${nodeCount} nodes · ${currentApp.value.cells.length} cells · ${currentApp.value.edges.length} edges`;
});

function kidsOf(k: NodeKindData): ChildEntry[] {
  switch (k.kind) {
    case NodeKind.NStack:
      return k.kids;
    case NodeKind.NEach:
      return k.kids;
    case NodeKind.NGrid:
      return k.kids;
    case NodeKind.NScreen:
      return k.kids;
    default:
      return [];
  }
}

// --- Share link ---
function getShareUrl(): string {
  if (!activeDemo.value) return '';
  return `${window.location.origin}?demo=${activeDemo.value.id}`;
}

function copyShareUrl() {
  const url = getShareUrl();
  if (url && navigator.clipboard) {
    navigator.clipboard.writeText(url);
  }
}
</script>

<template>
  <div class="valoric-app">
    <!-- View: Showcase -->
    <Transition name="fade" mode="out-in">
      <DemoShowcase v-if="!showDemo" @select="loadDemo">
        <template #intent-bar>
          <div class="inline-intent-bar">
            <span
              class="mode-toggle"
              @click="toggleMode"
              :title="mode === 'intent' ? 'Switch to URL mode' : 'Switch to intent mode'"
            >
              {{ mode === 'intent' ? '⌘' : '↩' }}
            </span>
            <input
              v-model="intent"
              class="inline-intent-input"
              :placeholder="mode === 'intent'
                ? (inputFocused || intent ? 'a restaurant called Marios with pizza pasta salad' : activePlaceholder)
                : 'paste a URL to import any page'"
              @focus="inputFocused = true"
              @blur="inputFocused = false"
              @keydown.enter="onSubmit"
            />
            <button class="inline-intent-btn" :disabled="!intent.trim()" @click="onSubmit">
              {{ mode === 'intent' ? 'generate' : 'import' }}
            </button>
          </div>
        </template>
      </DemoShowcase>

      <!-- View: Demo / Generated page -->
      <div v-else class="demo-view" :class="{ 'transitioning': transitioning }">
        <!-- Top bar -->
        <header class="demo-topbar">
          <button class="back-btn" @click="backToShowcase">
            ← Demos
          </button>
          <div class="demo-title">
            <span class="demo-position" v-if="activeDemo">
              {{ String(demos.findIndex(d => d.id === activeDemo?.id) + 1).padStart(2, '0') }}
            </span>
            <span v-if="activeDemo">{{ activeDemo.name }}</span>
            <span v-else>Generated</span>
            <span class="demo-badge" v-if="activeDemo">{{ activeDemo.archetype }}</span>
            <span class="demo-nav" v-if="activeDemo">
              <button class="demo-nav-btn" @click="navigateDemo(-1)" title="Previous demo (←)">←</button>
              <button class="demo-nav-btn" @click="navigateDemo(1)" title="Next demo (→)">→</button>
              <span class="demo-nav-total">/ {{ String(demos.length).padStart(2, '0') }}</span>
            </span>
          </div>
          <div class="demo-actions">
            <span
              class="action-btn"
              @click="editMode = !editMode"
              :class="{ 'active': editMode }"
            >
              {{ editMode ? '✓ Editing' : 'Edit' }}
            </span>
            <span
              class="action-btn"
              v-if="activeDemo"
              @click="copyShareUrl"
              title="Copy share link"
            >
              Share
            </span>
            <span class="status-pill">{{ statusText }}</span>
          </div>
        </header>

        <!-- Rendered page -->
        <main class="demo-canvas">
          <ValoricNode
            v-if="currentApp && rt"
            :node="currentApp.root"
            :rt="rt"
            :edit-mode="editMode"
            @text-edit="onTextEdit"
          />
        </main>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.valoric-app {
  min-height: 100vh;
}

/* Crossfade transition between showcase and demo */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.28s cubic-bezier(0.2, 0.8, 0.2, 1),
    transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.995);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.995);
}

/* Inline intent bar (in showcase) */
.inline-intent-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--paper-10);
  border: 1px solid var(--ink-20);
  border-radius: 10px;
  padding: 6px 6px 6px 12px;
  transition: border-color 0.15s;
}
.inline-intent-bar:focus-within {
  border-color: var(--ink-100);
}
.mode-toggle {
  font-size: 14px;
  color: var(--ink-50);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: color 0.15s;
}
.mode-toggle:hover {
  color: var(--ink-100);
}
.inline-intent-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-100);
  outline: none;
  min-width: 0;
}
.inline-intent-input::placeholder {
  color: var(--ink-40);
  font-weight: 400;
}
.inline-intent-btn {
  background: var(--ink-100);
  color: var(--paper-10);
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.15s;
}
.inline-intent-btn:hover {
  opacity: 0.85;
}
.inline-intent-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

/* Demo view */
.demo-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  opacity: 1;
  transition: opacity 0.2s;
}
.demo-view.transitioning {
  opacity: 0;
}

/* Top bar */
.demo-topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--ink-12);
  padding: 11px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.back-btn {
  background: var(--paper-10);
  border: 1px solid var(--ink-15);
  padding: 6px 13px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-60);
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.back-btn:hover {
  border-color: var(--ink-100);
  color: var(--ink-100);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}
.demo-title {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-100);
}
.demo-badge {
  font-size: 10px;
  font-weight: 600;
  color: var(--ink-40);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 6px;
  border: 1px solid var(--ink-15);
  border-radius: 4px;
}
.demo-position {
  font-size: 11px;
  font-weight: 700;
  font-family: monospace;
  color: var(--ink-30);
  letter-spacing: 0.08em;
}
.demo-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 8px;
}
.demo-nav-btn {
  background: none;
  border: 1px solid var(--ink-15);
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-50);
  cursor: pointer;
  transition: all 0.15s;
}
.demo-nav-btn:hover {
  color: var(--ink-100);
  border-color: var(--ink-100);
}
.demo-nav-total {
  font-size: 11px;
  font-family: monospace;
  color: var(--ink-30);
  margin-left: 2px;
}
.demo-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.action-btn {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-60);
  padding: 6px 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}
.action-btn:hover {
  color: var(--ink-100);
  border-color: var(--ink-20);
}
.action-btn.active {
  color: var(--ink-100);
  border-color: var(--ink-100);
}
.status-pill {
  font-size: 10px;
  font-family: monospace;
  color: var(--ink-40);
  padding: 4px 8px;
  background: var(--ink-10);
  border-radius: 4px;
}

/* Demo canvas */
.demo-canvas {
  flex: 1;
  padding: 0;
}
</style>
