<script setup lang="ts">
import { ref, computed } from 'vue';
import { parseIntent } from '@valoric/kernel/parser';
import { fold, Rt } from '@valoric/kernel/runtime';
import { App, NodeKindData, NodeKind, ChildEntry } from '@valoric/kernel/ir';

// --- State ---
const intent = ref('');
const mode = ref<'intent' | 'url'>('intent');
const currentApp = ref<App | null>(null);
const rt = ref<Rt | null>(null);
const editMode = ref(false);

// --- Archetype quick-starts ---
const examples = [
  'a restaurant called Mario\'s with pizza pasta salad and steak',
  'a portfolio for Studio North with branding web app editorial',
  'a shop called Goods with t-shirt hoodie cap mug poster',
  'a blog called Field Notes with Starting Fresh The Art of Less',
  'a saas called Pulse with typed IR one-page deploy BYOK',
  'a comic shop called Panels with Origins Rising Fall Return',
  'a fitness studio called Move with yoga HIIT strength pilates',
];

// --- Compile intent → App → Rt ---
function compile(input: string) {
  if (!input.trim()) return;
  try {
    const app = parseIntent(input);
    currentApp.value = app;
    rt.value = fold(app);
  } catch (e) {
    console.error('compile error:', e);
  }
}

function onSubmit() {
  if (mode.value === 'intent') {
    compile(intent.value);
  } else {
    // URL mode: brownfield ingest
    ingestUrl(intent.value);
  }
}

function onExample(example: string) {
  intent.value = example;
  compile(example);
}

// --- Brownfield ingest: URL → snapshot → fold to IR ---
async function ingestUrl(url: string) {
  // For MVP: parse the URL for a name, generate a landing
  // In production: fetch → snapshot DOM → fold to IR
  try {
    const domain = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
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

// --- Edit: update slot in Rt for live re-render ---
function onTextEdit(nodeId: string, text: string) {
  if (rt.value) {
    if (!rt.value.slots[nodeId]) rt.value.slots[nodeId] = {};
    rt.value.slots[nodeId]['text'] = text;
  }
}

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
    case NodeKind.NStack: return k.kids;
    case NodeKind.NEach: return k.kids;
    case NodeKind.NGrid: return k.kids;
    case NodeKind.NScreen: return k.kids;
    default: return [];
  }
}
</script>

<template>
  <div class="valoric-shell">
    <!-- Intent bar: one action, no prose -->
    <header class="intent-bar">
      <span
        class="url-mode"
        @click="toggleMode"
        :title="mode === 'intent' ? 'Switch to URL ingest' : 'Switch to intent mode'"
      >
        {{ mode === 'intent' ? '⌘' : '↩' }}
      </span>
      <input
        v-model="intent"
        class="intent-input"
        :placeholder="mode === 'intent'
          ? 'a restaurant called Mario\'s with pizza pasta salad'
          : 'paste a URL to import any page'"
        @keydown.enter="onSubmit"
        autofocus
      />
      <button class="intent-btn" :disabled="!intent.trim()" @click="onSubmit">
        {{ mode === 'intent' ? 'generate' : 'import' }}
      </button>
    </header>

    <!-- Archetype chips -->
    <div v-if="!currentApp" class="chips">
      <span
        v-for="ex in examples"
        :key="ex"
        class="chip"
        @click="onExample(ex)"
      >
        {{ ex.split(' ').slice(0, 4).join(' ') }}…
      </span>
    </div>

    <!-- Rendered page -->
    <main v-if="currentApp && rt" class="page-canvas">
      <ValoricNode
        :node="currentApp.root"
        :rt="rt"
        :edit-mode="editMode"
        @text-edit="onTextEdit"
      />
    </main>

    <!-- Empty state -->
    <div v-if="!currentApp" class="empty-state">
      <div class="hint">type what you want. get a page.</div>
    </div>

    <!-- Status bar -->
    <footer v-if="currentApp" class="status-bar">
      <span>{{ statusText }}</span>
      <span style="cursor: pointer" @click="editMode = !editMode">
        {{ editMode ? '✓ editing' : 'edit' }}
      </span>
    </footer>
  </div>
</template>
