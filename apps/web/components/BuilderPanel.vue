<script setup lang="ts">
import {
  type App,
  Cols,
  Dir,
  type Node,
  NodeKind,
  type NodeKindData,
  Role,
  SpaceRank,
  type Style,
} from '@valoric/kernel/ir';
import { computed, ref } from 'vue';
import {
  addChild,
  duplicateNode,
  kidsOf,
  makeNode,
  patchContent,
  patchStyle,
  removeNode,
  updateNode,
} from '../lib/builder';
import AIChatPanel from './AIChatPanel.vue';

const props = defineProps<{
  app: App;
  selectedId: string | null;
}>();

const emit = defineEmits<{
  mutate: [app: App];
  select: [nodeId: string | null];
}>();

// Panel tab: 'properties' | 'ai'
const activeTab = ref<'properties' | 'ai'>('properties');

// --- Find selected node ---
const selectedNode = computed((): Node | null => {
  if (!props.selectedId) return null;
  return findNodeById(props.app.root, props.selectedId);
});

function findNodeById(node: Node, id: string): Node | null {
  if (node.id === id) return node;
  const kids = kidsOf(node.k);
  for (const c of kids) {
    const found = findNodeById(
      { id: c.id, k: c.k, style: c.style, role: c.role },
      id,
    );
    if (found) return found;
  }
  return null;
}

// --- Layer tree ---
interface LayerItem {
  id: string;
  kind: string;
  label: string;
  depth: number;
  isContainer: boolean;
}

const layers = computed((): LayerItem[] => {
  const items: LayerItem[] = [];
  function walk(node: Node, depth: number) {
    const k = node.k;
    const isContainer =
      k.kind === NodeKind.NStack ||
      k.kind === NodeKind.NGrid ||
      k.kind === NodeKind.NEach ||
      k.kind === NodeKind.NScreen;
    let label = kindShort(k);
    if (k.kind === NodeKind.NText && k.content) label = k.content.slice(0, 28);
    else if (k.kind === NodeKind.NButton) label = k.label.slice(0, 28);
    items.push({
      id: node.id,
      kind: NodeKind[k.kind],
      label,
      depth,
      isContainer,
    });
    for (const c of kidsOf(k))
      walk({ id: c.id, k: c.k, style: c.style, role: c.role }, depth + 1);
  }
  walk(props.app.root, 0);
  return items;
});

function kindShort(k: NodeKindData): string {
  if (k.kind === NodeKind.NText) return 'Text';
  if (k.kind === NodeKind.NButton) return 'Button';
  if (k.kind === NodeKind.NInput) return 'Input';
  if (k.kind === NodeKind.NStack) return k.dir === Dir.DH ? 'Row' : 'Column';
  if (k.kind === NodeKind.NGrid) return 'Grid';
  if (k.kind === NodeKind.NEach) return 'Repeat';
  if (k.kind === NodeKind.NImg) return 'Image';
  if (k.kind === NodeKind.NScreen) return 'Screen';
  if (k.kind === NodeKind.NCheckout) return 'Checkout';
  return 'Node';
}

function selectLayer(id: string) {
  emit('select', id);
}

// --- Mutations ---
function mutate(fn: (app: App) => App) {
  emit('mutate', fn(props.app));
}

function updateContent(key: string, value: string) {
  if (!props.selectedId) return;
  mutate((app) =>
    patchContent(app, props.selectedId!, {
      [key]: value,
    } as Partial<NodeKindData>),
  );
}

function updateStyle(
  key: keyof Style,
  value: string | number | boolean | undefined,
) {
  if (!props.selectedId) return;
  mutate((app) =>
    patchStyle(app, props.selectedId!, { [key]: value } as Partial<Style>),
  );
}

function setRole(role: Role) {
  if (!props.selectedId) return;
  mutate((app) => updateNode(app, props.selectedId!, (n) => ({ ...n, role })));
}

function toggleDir() {
  if (!props.selectedId || !selectedNode.value) return;
  const cur = selectedNode.value.k;
  if (cur.kind !== NodeKind.NStack) return;
  mutate((app) =>
    patchContent(app, props.selectedId!, {
      dir: cur.dir === Dir.DH ? Dir.DV : Dir.DH,
    } as Partial<NodeKindData>),
  );
}

function setCols(c: Cols) {
  if (!props.selectedId) return;
  mutate((app) =>
    patchContent(app, props.selectedId!, { c } as Partial<NodeKindData>),
  );
}

function setGap(gap: SpaceRank) {
  if (!props.selectedId) return;
  mutate((app) =>
    patchContent(app, props.selectedId!, { gap } as Partial<NodeKindData>),
  );
}

function addChildKind(kind: NodeKind) {
  if (!props.selectedId) return;
  const child = makeNode(kind);
  mutate((app) => addChild(app, props.selectedId!, child));
}

function deleteSelected() {
  if (!props.selectedId) return;
  mutate((app) => removeNode(app, props.selectedId!));
  emit('select', null);
}

function duplicateSelected() {
  if (!props.selectedId) return;
  mutate((app) => duplicateNode(app, props.selectedId!));
}

// --- Style options ---
const stepOptions = [
  { v: '-2', label: 'XS' },
  { v: '-1', label: 'S' },
  { v: '0', label: 'M' },
  { v: '1', label: 'L' },
  { v: '2', label: 'XL' },
  { v: '3', label: '2XL' },
  { v: '4', label: '3XL' },
  { v: '5', label: '4XL' },
];
const fgOptions = [
  'ink-100',
  'ink-90',
  'ink-80',
  'ink-70',
  'ink-60',
  'ink-50',
  'ink-40',
  'ink-30',
];
const weightOptions = ['400', '500', '600', '700', '800'];
const alignOptions: { v: Style['align']; label: string }[] = [
  { v: 'left', label: 'Left' },
  { v: 'center', label: 'Center' },
  { v: 'right', label: 'Right' },
];
const roleOptions: { v: Role; label: string }[] = [
  { v: Role.RHead, label: 'Heading' },
  { v: Role.RSub, label: 'Subhead' },
  { v: Role.RBody, label: 'Body' },
  { v: Role.RNote, label: 'Caption' },
  { v: Role.RNone, label: 'None' },
];
const gapOptions: { v: SpaceRank; label: string }[] = [
  { v: SpaceRank.Micro, label: '0' },
  { v: SpaceRank.Inline, label: '1' },
  { v: SpaceRank.Within, label: '2' },
  { v: SpaceRank.GroupPad, label: '3' },
  { v: SpaceRank.Between, label: '4' },
  { v: SpaceRank.Sections, label: '5' },
];
const colOptions: { v: Cols; label: string }[] = [
  { v: Cols.C2, label: '2' },
  { v: Cols.C3, label: '3' },
  { v: Cols.C4, label: '4' },
  { v: Cols.C6, label: '6' },
];
const padOptions: { v: SpaceRank; label: string }[] = [
  { v: SpaceRank.Micro, label: 'XS' },
  { v: SpaceRank.Inline, label: 'S' },
  { v: SpaceRank.Within, label: 'M' },
  { v: SpaceRank.GroupPad, label: 'L' },
  { v: SpaceRank.Between, label: 'XL' },
  { v: SpaceRank.Sections, label: '2XL' },
  { v: SpaceRank.Page, label: 'Page' },
];
const radiusOptions = [
  { v: '0', label: 'None' },
  { v: '4px', label: 'S' },
  { v: '6px', label: 'M' },
  { v: '8px', label: 'L' },
  { v: '12px', label: 'XL' },
  { v: '9999px', label: 'Full' },
];

const isContainer = computed(() =>
  selectedNode.value
    ? selectedNode.value.k.kind === NodeKind.NStack ||
      selectedNode.value.k.kind === NodeKind.NGrid ||
      selectedNode.value.k.kind === NodeKind.NScreen
    : false,
);

const gridCols = computed(() => {
  const k = selectedNode.value?.k;
  return k?.kind === NodeKind.NGrid ? k.c : undefined;
});

const nodeGap = computed(() => {
  const k = selectedNode.value?.k;
  if (k?.kind === NodeKind.NStack || k?.kind === NodeKind.NGrid) return k.gap;
  return undefined;
});
</script>

<template>
  <aside class="builder-panel">
    <!-- Tab switcher -->
    <div class="panel-tabs">
      <button
        class="panel-tab"
        :class="{ 'tab-active': activeTab === 'properties' }"
        @click="activeTab = 'properties'"
      >
        ✎ Design
      </button>
      <button
        class="panel-tab"
        :class="{ 'tab-active': activeTab === 'ai' }"
        @click="activeTab = 'ai'"
      >
        ⚡ AI Edit
      </button>
    </div>

    <!-- Properties tab -->
    <div v-show="activeTab === 'properties'" class="panel-scroll">
      <!-- Layer tree -->
      <div class="panel-section">
        <div class="panel-head">
          <span class="panel-title">Layers</span>
        </div>
        <div class="layer-tree">
          <div
            v-for="layer in layers"
            :key="layer.id"
            class="layer-item"
            :class="{ 'layer-active': layer.id === selectedId }"
            :style="{ paddingLeft: `${layer.depth * 14 + 8}px` }"
            @click="selectLayer(layer.id)"
          >
            <span class="layer-kind">{{ layer.kind }}</span>
            <span class="layer-label">{{ layer.label }}</span>
          </div>
        </div>
      </div>

      <!-- Properties (when a node is selected) -->
      <template v-if="selectedNode">
        <div class="panel-section">
          <div class="panel-head">
            <span class="panel-title">{{ kindShort(selectedNode.k) }}</span>
            <span class="panel-id">{{ selectedNode.id }}</span>
          </div>

          <!-- Content editors per kind -->
          <div class="prop-group">
            <template v-if="selectedNode.k.kind === NodeKind.NText">
              <label class="prop-label">Text</label>
              <textarea
                class="prop-textarea"
                :value="selectedNode.k.content"
                rows="3"
                @input="updateContent('content', ($event.target as HTMLTextAreaElement).value)"
              />
            </template>
            <template v-else-if="selectedNode.k.kind === NodeKind.NButton">
              <label class="prop-label">Label</label>
              <input
                class="prop-input"
                :value="selectedNode.k.label"
                @input="updateContent('label', ($event.target as HTMLInputElement).value)"
              />
            </template>
            <template v-else-if="selectedNode.k.kind === NodeKind.NInput">
              <label class="prop-label">Placeholder</label>
              <input
                class="prop-input"
                :value="selectedNode.k.placeholder"
                @input="updateContent('placeholder', ($event.target as HTMLInputElement).value)"
              />
            </template>
            <template v-else-if="selectedNode.k.kind === NodeKind.NImg">
              <label class="prop-label">Alt text</label>
              <input
                class="prop-input"
                :value="selectedNode.k.alt"
                @input="updateContent('alt', ($event.target as HTMLInputElement).value)"
              />
            </template>
          </div>

          <!-- Role (text nodes) -->
          <div class="prop-group" v-if="selectedNode.k.kind === NodeKind.NText">
            <label class="prop-label">Role</label>
            <div class="seg">
              <button
                v-for="r in roleOptions"
                :key="r.v"
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.role === r.v }"
                @click="setRole(r.v)"
              >{{ r.label }}</button>
            </div>
          </div>

          <!-- Direction (stacks) -->
          <div class="prop-group" v-if="selectedNode.k.kind === NodeKind.NStack">
            <label class="prop-label">Direction</label>
            <div class="seg">
              <button
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.k.dir === Dir.DV }"
                @click="toggleDir()"
              >Col</button>
              <button
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.k.dir === Dir.DH }"
                @click="toggleDir()"
              >Row</button>
            </div>
          </div>

          <!-- Columns (grid) -->
          <div class="prop-group" v-if="selectedNode.k.kind === NodeKind.NGrid">
            <label class="prop-label">Columns</label>
            <div class="seg">
              <button
                v-for="c in colOptions"
                :key="c.v"
                class="seg-btn"
                :class="{ 'seg-active': gridCols === c.v }"
                @click="setCols(c.v)"
              >{{ c.label }}</button>
            </div>
          </div>

          <!-- Gap -->
          <div class="prop-group" v-if="selectedNode.k.kind === NodeKind.NStack || selectedNode.k.kind === NodeKind.NGrid">
            <label class="prop-label">Gap</label>
            <div class="seg">
              <button
                v-for="g in gapOptions"
                :key="g.v"
                class="seg-btn"
                :class="{ 'seg-active': nodeGap === g.v }"
                @click="setGap(g.v)"
              >{{ g.label }}</button>
            </div>
          </div>
        </div>

        <!-- Style -->
        <div class="panel-section" v-if="selectedNode.style">
          <div class="panel-head">
            <span class="panel-title">Style</span>
          </div>
          <div class="prop-group">
            <label class="prop-label">Size</label>
            <div class="seg">
              <button
                v-for="s in stepOptions"
                :key="s.v"
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.style?.step === s.v }"
                @click="updateStyle('step', s.v)"
              >{{ s.label }}</button>
            </div>
          </div>
          <div class="prop-group">
            <label class="prop-label">Color</label>
            <div class="seg seg-wrap">
              <button
                v-for="c in fgOptions"
                :key="c"
                class="seg-btn seg-sm"
                :class="{ 'seg-active': selectedNode.style?.fg === c }"
                @click="updateStyle('fg', c)"
              >
                <span class="swatch" :style="{ background: `var(--${c.replace('ink', 'ink')})` }"></span>
                {{ c.replace('ink-', '') }}
              </button>
            </div>
          </div>
          <div class="prop-group">
            <label class="prop-label">Weight</label>
            <div class="seg">
              <button
                v-for="w in weightOptions"
                :key="w"
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.style?.weight === w }"
                @click="updateStyle('weight', w)"
              >{{ w }}</button>
            </div>
          </div>
          <div class="prop-group">
            <label class="prop-label">Align</label>
            <div class="seg">
              <button
                v-for="a in alignOptions"
                :key="a.v"
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.style?.align === a.v }"
                @click="updateStyle('align', a.v)"
              >{{ a.label }}</button>
            </div>
          </div>
          <div class="prop-group">
            <label class="prop-label">Padding</label>
            <div class="seg">
              <button
                v-for="p in padOptions"
                :key="p.v"
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.style?.pad === p.v }"
                @click="updateStyle('pad', p.v)"
              >{{ p.label }}</button>
            </div>
          </div>
          <div class="prop-group">
            <label class="prop-label">Radius</label>
            <div class="seg">
              <button
                v-for="r in radiusOptions"
                :key="r.v"
                class="seg-btn"
                :class="{ 'seg-active': selectedNode.style?.radius === r.v }"
                @click="updateStyle('radius', r.v)"
              >{{ r.label }}</button>
            </div>
          </div>
        </div>

        <!-- Add child (containers) -->
        <div class="panel-section" v-if="isContainer">
          <div class="panel-head">
            <span class="panel-title">Add element</span>
          </div>
          <div class="add-grid">
            <button class="add-btn" @click="addChildKind(NodeKind.NText)">Text</button>
            <button class="add-btn" @click="addChildKind(NodeKind.NButton)">Button</button>
            <button class="add-btn" @click="addChildKind(NodeKind.NInput)">Input</button>
            <button class="add-btn" @click="addChildKind(NodeKind.NStack)">Column</button>
            <button class="add-btn" @click="addChildKind(NodeKind.NGrid)">Grid</button>
            <button class="add-btn" @click="addChildKind(NodeKind.NImg)">Image</button>
          </div>
        </div>

        <!-- Actions -->
        <div class="panel-section panel-actions">
          <button class="action-btn-dup" @click="duplicateSelected" title="Duplicate element">⎘ Duplicate</button>
          <button class="delete-btn" @click="deleteSelected" title="Delete element">Delete</button>
        </div>
      </template>

      <div v-else class="panel-empty">
        <p>Click any element on the canvas to edit it.</p>
        <p class="panel-hint">Use the layers list above to navigate.</p>
        <p class="panel-hint">Or switch to AI Edit for conversational changes.</p>
      </div>
    </div>

    <!-- AI Edit tab -->
    <div v-show="activeTab === 'ai'" class="panel-ai">
      <AIChatPanel
        :app="app"
        :selected-id="selectedId"
        @mutate="(app) => emit('mutate', app)"
        @select="(id) => emit('select', id)"
      />
    </div>
  </aside>
</template>

<style scoped>
.builder-panel {
  width: 300px;
  min-width: 300px;
  height: 100%;
  background: var(--paper-10);
  border-right: 1px solid var(--ink-12);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Tab switcher */
.panel-tabs {
  display: flex;
  gap: 2px;
  padding: 8px 8px 0;
  background: var(--paper-10);
  border-bottom: 1px solid var(--ink-10);
}
.panel-tab {
  flex: 1;
  border: none;
  background: transparent;
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-40);
  cursor: pointer;
  border-radius: 6px 6px 0 0;
  transition: all 0.12s;
  border-bottom: 2px solid transparent;
}
.panel-tab:hover {
  color: var(--ink-70);
  background: var(--ink-8);
}
.tab-active {
  color: var(--ink-100);
  border-bottom-color: var(--ink-100);
  background: transparent;
}

/* Scrollable content */
.panel-scroll {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

/* AI tab fills remaining space */
.panel-ai {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.panel-section {
  border-bottom: 1px solid var(--ink-10);
  padding: 14px 16px;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.panel-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-50);
}
.panel-id {
  font-size: 10px;
  font-family: ui-monospace, monospace;
  color: var(--ink-30);
}

/* Layer tree */
.layer-tree {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.layer-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.1s;
  font-size: 12px;
}
.layer-item:hover {
  background: var(--ink-8);
}
.layer-active {
  background: color-mix(in srgb, var(--accent) 12%, transparent);
}
.layer-active .layer-kind {
  color: var(--accent);
}
.layer-kind {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-40);
  flex-shrink: 0;
  width: 48px;
}
.layer-label {
  color: var(--ink-80);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

/* Props */
.prop-group {
  margin-bottom: 12px;
}
.prop-group:last-child {
  margin-bottom: 0;
}
.prop-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-40);
  margin-bottom: 6px;
}
.prop-input,
.prop-textarea {
  width: 100%;
  border: 1px solid var(--ink-15);
  border-radius: 6px;
  padding: 7px 10px;
  font-size: 13px;
  font-family: inherit;
  color: var(--ink-100);
  background: var(--paper-10);
  outline: none;
  transition: border-color 0.12s;
}
.prop-input:focus,
.prop-textarea:focus {
  border-color: var(--accent);
}
.prop-textarea {
  resize: vertical;
  min-height: 60px;
}

/* Segmented control */
.seg {
  display: flex;
  gap: 2px;
  background: var(--ink-8);
  border-radius: 7px;
  padding: 2px;
}
.seg-wrap {
  flex-wrap: wrap;
}
.seg-btn {
  flex: 1;
  border: none;
  background: transparent;
  padding: 5px 8px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-50);
  cursor: pointer;
  transition: all 0.1s;
  white-space: nowrap;
}
.seg-btn:hover {
  color: var(--ink-80);
}
.seg-active {
  background: var(--paper-10);
  color: var(--ink-100);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}
.seg-sm {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 4px;
}
.swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  display: inline-block;
}

/* Add element grid */
.add-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.add-btn {
  border: 1px solid var(--ink-15);
  background: var(--paper-10);
  border-radius: 7px;
  padding: 9px 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-70);
  cursor: pointer;
  transition: all 0.12s;
}
.add-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 6%, transparent);
}

/* Actions row */
.panel-actions {
  display: flex;
  gap: 6px;
}
.action-btn-dup {
  flex: 1;
  border: 1px solid var(--ink-15);
  background: var(--paper-10);
  border-radius: 7px;
  padding: 9px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-60);
  cursor: pointer;
  transition: all 0.12s;
}
.action-btn-dup:hover {
  border-color: var(--ink-100);
  color: var(--ink-100);
}
.delete-btn {
  flex: 1;
  border: 1px solid color-mix(in srgb, #dc2626 30%, transparent);
  background: transparent;
  border-radius: 7px;
  padding: 9px;
  font-size: 12px;
  font-weight: 600;
  color: #dc2626;
  cursor: pointer;
  transition: all 0.12s;
}
.delete-btn:hover {
  background: color-mix(in srgb, #dc2626 8%, transparent);
}

/* Empty state */
.panel-empty {
  padding: 28px 18px;
  text-align: center;
  color: var(--ink-40);
  font-size: 13px;
  line-height: 1.6;
}
.panel-hint {
  font-size: 11px;
  color: var(--ink-30);
  margin-top: 6px;
}
</style>
