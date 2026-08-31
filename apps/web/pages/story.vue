<template>
  <div class="story-page">
    <!-- ── Progress nav ── -->
    <nav class="story-nav">
      <div class="story-brand" @click="regenerate">
        <span class="brand-mark">◇</span>
        <span class="brand-name">Valoric</span>
      </div>

      <div class="story-steps">
        <button
          v-for="(step, i) in STEPS"
          :key="step.id"
          class="story-step-btn"
          :class="{
            'step-active': stepIndex === i,
            'step-done': stepIndex > i,
            'step-disabled': !generated && i > 0,
          }"
          :disabled="!generated && i > 0"
          @click="goStep(i)"
        >
          <span class="step-icon">{{ step.icon }}</span>
          <span class="step-info">
            <span class="step-name">{{ step.label }}</span>
            <span class="step-desc">{{ step.desc }}</span>
          </span>
          <span v-if="i < STEPS.length - 1" class="step-arrow">→</span>
        </button>
      </div>

      <div class="story-actions">
        <button class="story-reset" @click="regenerate">↺ New</button>
      </div>
    </nav>

    <!-- ── Main content ── -->
    <main class="story-main">
      <!-- STEP 0: Intent -->
      <section v-if="stepIndex === 0" class="story-section story-intent-step">
        <div class="step-hero">
          <h1 class="step-title">What page do<br />you need?</h1>
          <p class="step-sub">
            Describe it in a sentence. The compiler turns your intent into a
            typed document model — no templates, no dragging, no guessing.
          </p>
        </div>

        <div class="intent-input-wrap">
          <input
            v-model="intent"
            class="intent-input"
            placeholder="a restaurant called Marios with pizza pasta salad"
            @keydown.enter="generate"
          />
          <button
            class="intent-generate"
            :disabled="!intent.trim() || isGenerating"
            @click="generate"
          >
            {{ isGenerating ? '···' : 'Generate →' }}
          </button>
        </div>

        <div class="intent-examples">
          <span class="examples-label">Try:</span>
          <button
            v-for="ex in examples"
            :key="ex"
            class="example-chip"
            @click="intent = ex"
          >
            {{ ex.length > 38 ? ex.slice(0, 38) + '…' : ex }}
          </button>
        </div>

        <div class="step-connection">
          <span class="connection-line"></span>
          <span class="connection-label">Your sentence becomes structured data</span>
          <span class="connection-line"></span>
        </div>
      </section>

      <!-- STEP 1: Parse -->
      <section v-else-if="stepIndex === 1" class="story-section">
        <div class="step-header">
          <h2 class="step-h2">Parse</h2>
          <p class="step-p">
            Rule-based archetype detection + entity extraction. No LLM.
            Deterministic. Your sentence becomes a structured intent object.
          </p>
        </div>

        <div class="panel-split">
          <div class="panel-left">
            <h3 class="panel-h3">Raw Input</h3>
            <pre class="code-block">{{ intent }}</pre>
          </div>
          <div class="panel-right">
            <h3 class="panel-h3">Parsed Intent</h3>
            <pre v-if="parsed" class="code-block">{{ JSON.stringify(parsed, null, 2) }}</pre>
          </div>
        </div>

        <div class="step-connection">
          <span class="connection-line"></span>
          <span class="connection-label">The archetype determines which builder runs</span>
          <span class="connection-line"></span>
        </div>

        <div class="archetype-showcase" v-if="parsed">
          <div class="arch-card">
            <span class="arch-name">{{ parsed.archetype }}</span>
            <span class="arch-arrow">→</span>
            <span class="arch-result">build{{ capitalize(parsed.archetype) }}()</span>
          </div>
        </div>
      </section>

      <!-- STEP 2: IR -->
      <section v-else-if="stepIndex === 2 && irApp" class="story-section">
        <div class="step-header">
          <h2 class="step-h2">IR — The Typed Substrate</h2>
          <p class="step-p">
            Everything is a typed document. Cells (data), Edges (wiring), Nodes (tree).
            This is the source of truth — the page is a pure function of this object.
          </p>
        </div>

        <div class="panel-split">
          <div class="panel-left">
            <h3 class="panel-h3">Node Tree</h3>
            <pre class="code-block code-sm">{{ irTreeSummary(irApp) }}</pre>
          </div>
          <div class="panel-right">
            <div class="ir-subsection">
              <h3 class="panel-h3">Cells (Data)</h3>
              <pre class="code-block code-sm">{{ cellsSummary }}</pre>
            </div>
            <div class="ir-subsection">
              <h3 class="panel-h3">Edges (Wiring)</h3>
              <pre class="code-block code-sm">{{ edgesSummary }}</pre>
            </div>
          </div>
        </div>

        <div class="step-connection">
          <span class="connection-line"></span>
          <span class="connection-label">Edges resolve data from cells into node slots</span>
          <span class="connection-line"></span>
        </div>
      </section>

      <!-- STEP 3: Fold -->
      <section v-else-if="stepIndex === 3 && irApp && rtResult" class="story-section">
        <div class="step-header">
          <h2 class="step-h2">Fold — Data Resolved</h2>
          <p class="step-p">
            <code>fold(App) → Rt</code>. A pure function evaluates the IR:
            initializes cells, resolves edges, instantiates repeaters.
          </p>
        </div>

        <div class="panel-split">
          <div class="panel-left">
            <h3 class="panel-h3">Resolved Slots</h3>
            <pre class="code-block code-sm">{{ slotsSummary }}</pre>
          </div>
          <div class="panel-right">
            <h3 class="panel-h3">Cell Values</h3>
            <pre class="code-block code-sm">{{ cellValuesSummary }}</pre>
          </div>
        </div>

        <div class="step-connection">
          <span class="connection-line"></span>
          <span class="connection-label">Now render: each node maps to HTML, style maps to classes</span>
          <span class="connection-line"></span>
        </div>
      </section>

      <!-- STEP 4: Render -->
      <section v-else-if="stepIndex === 4 && irApp && rtResult" class="story-section">
        <div class="step-header">
          <h2 class="step-h2">Render — The Live Page</h2>
          <p class="step-p">
            IR + Rt → HTML. Every alignment, every spacing role, every pixel
            is determined by the typed IR. Nothing is accidental.
          </p>
        </div>

        <div class="render-preview">
          <div class="render-frame">
            <div class="render-inner">
              <StoryPreview :node="irApp.root" :rt="rtResult" :node-id="irApp.root.id" />
            </div>
          </div>
        </div>

        <div class="step-connection">
          <span class="connection-line"></span>
          <span class="connection-label">The same IR compiles to static HTML — zero runtime</span>
          <span class="connection-line"></span>
        </div>
      </section>

      <!-- STEP 5: SSG -->
      <section v-else-if="stepIndex === 5 && ssgResult && stats" class="story-section">
        <div class="step-header">
          <h2 class="step-h2">Static HTML Export</h2>
          <p class="step-p">
            The IR you saw IS the code that ships. No framework runtime. No JavaScript.
            Just a self-contained HTML file with baked CSS.
          </p>
        </div>

        <div class="ssg-stats">
          <div class="ssg-stat"><span class="ssg-num">{{ stats.nodes }}</span><span class="ssg-label">nodes</span></div>
          <div class="ssg-stat"><span class="ssg-num">{{ stats.cells }}</span><span class="ssg-label">cells</span></div>
          <div class="ssg-stat"><span class="ssg-num">{{ stats.edges }}</span><span class="ssg-label">edges</span></div>
          <div class="ssg-stat"><span class="ssg-num">{{ stats.slots }}</span><span class="ssg-label">slots</span></div>
          <div class="ssg-stat ssg-stat-highlight"><span class="ssg-num">{{ formatBytes(stats.bytes) }}</span><span class="ssg-label">self-contained</span></div>
        </div>

        <div class="ssg-code-wrap">
          <div class="ssg-code-header">
            <span class="ssg-filename">index.html</span>
            <span class="ssg-note">IR → HTML. No runtime. No JS. No framework.</span>
          </div>
          <pre class="ssg-code"><code>{{ ssgResult.html.slice(0, 5000) }}{{ ssgResult.html.length > 5000 ? '\n…(truncated)' : '' }}</code></pre>
        </div>

        <div class="ssg-actions">
          <button class="ssg-btn-primary" @click="downloadHtml">↓ Download .html</button>
          <button class="ssg-btn" @click="copyHtml">{{ copyLabel }}</button>
        </div>

        <div class="story-reset-wrap">
          <button class="story-start-over" @click="regenerate">↺ Start over with new intent</button>
        </div>
      </section>
    </main>

    <!-- ── Footer nav ── -->
    <footer class="story-footer">
      <button class="nav-btn" @click="prevStep" :disabled="stepIndex === 0">← Back</button>
      <span class="nav-progress">{{ stepIndex + 1 }} / {{ STEPS.length }}</span>
      <button class="nav-btn nav-btn-next" @click="nextStep" :disabled="stepIndex === STEPS.length - 1">
        {{ stepIndex === 0 ? 'Generate' : 'Next' }} →
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import {
  type App,
  type ChildEntry,
  type Dir,
  NodeKind,
  type NodeKindData,
  type Role,
  type SpaceRank,
  type Style,
  ValKind,
} from '@valoric/kernel/ir';
import { parseIntent } from '@valoric/kernel/parser';
import { fold, getCell, type Rt, resolveSlot } from '@valoric/kernel/runtime';
import { compileCss, compile as compileSSG } from '@valoric/ssg';
import { computed, defineComponent, h, onMounted, ref, watch } from 'vue';

useHead({
  style: [{ children: compileCss() }] as any,
});

interface PreviewNode {
  id: string;
  k: NodeKindData;
  style?: Style;
  role?: Role;
}

const StoryPreview = defineComponent({
  name: 'StoryPreview',
  props: {
    node: { type: Object as any, required: true },
    rt: { type: Object as any, required: true },
    nodeId: { type: String, default: 'root' },
    instancePrefix: { type: String, default: '' },
  },
  render() {
    const node = this.node as PreviewNode;
    const rt = this.rt as Rt;
    const nid = this.instancePrefix
      ? `${this.instancePrefix}__${this.nodeId ?? 'root'}`
      : (this.nodeId ?? 'root');
    return renderNode(node.k, node, nid, rt);
  },
});

function renderNode(
  k: NodeKindData,
  node: PreviewNode,
  nid: string,
  rt: Rt,
): any {
  switch (k.kind) {
    case NodeKind.NText: {
      const slotVal = resolveSlot(rt, nid, 'text');
      const content = slotVal || k.content;
      if (!content) return null;
      const tag = roleToTag(node.role);
      const cls = styleToClass(node.style);
      return h(tag, { class: cls || undefined }, content);
    }
    case NodeKind.NButton: {
      const slotVal = resolveSlot(rt, nid, 'label');
      const label = slotVal || k.label;
      const cls = styleToClass(node.style);
      return h('button', { class: cls || undefined }, label);
    }
    case NodeKind.NInput: {
      const cls = styleToClass(node.style);
      return h('input', {
        placeholder: k.placeholder,
        class: cls || undefined,
      });
    }
    case NodeKind.NStack: {
      const dirClass = (k.dir as Dir) === 0 ? 'v-row' : 'v-col';
      const gapClass = gapToClass(k.gap as SpaceRank);
      const styleCls = styleToClass(node.style);
      const cls = [dirClass, gapClass, styleCls].filter(Boolean).join(' ');
      const kids = k.kids.map((child: ChildEntry) =>
        renderNode(
          child.k,
          { id: child.id, k: child.k, style: child.style, role: child.role },
          `${nid}__${child.id}`,
          rt,
        ),
      );
      return h('div', { class: cls }, kids);
    }
    case NodeKind.NGrid: {
      const colsClass = ['cols2', 'cols3', 'cols4', 'cols6'][k.c];
      const gapClass = gapToClass(k.gap as SpaceRank);
      const styleCls = styleToClass(node.style);
      const cls = ['v-grid', colsClass, gapClass, styleCls]
        .filter(Boolean)
        .join(' ');
      const kids = k.kids.map((child: ChildEntry) =>
        renderNode(
          child.k,
          { id: child.id, k: child.k, style: child.style, role: child.role },
          `${nid}__${child.id}`,
          rt,
        ),
      );
      return h('div', { class: cls }, kids);
    }
    case NodeKind.NEach: {
      const cell = getCell(rt, k.src) as any;
      if (!cell.items) return h('div', { class: 'v-each' });
      const styleCls = styleToClass(node.style);
      const cls = ['v-each', 'v-each-cols', 'g6', styleCls]
        .filter(Boolean)
        .join(' ');
      const kids: any[] = [];
      cell.items.forEach((_item: any, i: number) => {
        for (const tmpl of k.kids) {
          kids.push(
            renderNode(
              tmpl.k,
              { id: tmpl.id, k: tmpl.k, style: tmpl.style, role: tmpl.role },
              `${nid}__${i}__${tmpl.id}`,
              rt,
            ),
          );
        }
      });
      return h('div', { class: cls }, kids);
    }
    case NodeKind.NScreen: {
      const styleCls = styleToClass(node.style);
      const cls = ['v-screen', styleCls].filter(Boolean).join(' ');
      const kids = k.kids.map((child: ChildEntry) =>
        renderNode(
          child.k,
          { id: child.id, k: child.k, style: child.style, role: child.role },
          `${nid}__${child.id}`,
          rt,
        ),
      );
      return h('div', { class: cls }, kids);
    }
    default:
      return null;
  }
}

function roleToTag(role?: Role): string {
  const m: Record<number, string> = {
    0: 'h1',
    1: 'h2',
    2: 'p',
    3: 'span',
    4: 'nav',
    5: 'div',
    6: 'figure',
    7: 'data',
  };
  return role !== undefined ? m[role] || 'div' : 'div';
}

function gapToClass(gap?: SpaceRank): string {
  const m: Record<number, string> = {
    0: 'g1',
    1: 'g2',
    2: 'g3',
    3: 'g4',
    4: 'g6',
    5: 'g12',
    6: 'g16',
  };
  return gap !== undefined ? (m[gap] ?? 'g4') : 'g4';
}

function styleToClass(style?: Style): string {
  if (!style) return '';
  const cls: string[] = [];
  if (style.step) {
    const m: Record<string, string> = {
      '-2': 'step-xs',
      '-1': 'step-sm',
      '0': 'step-base',
      '1': 'step-lg',
      '2': 'step-xl',
      '3': 'step-2xl',
      '4': 'step-3xl',
      '5': 'step-4xl',
      mono0: 'step-sm mono',
      mono1: 'step-base mono',
    };
    if (m[style.step]) cls.push(m[style.step]);
  }
  if (style.fg) {
    const m: Record<string, string> = {
      'ink-100': 'c-i100',
      'ink-90': 'c-i90',
      'ink-80': 'c-i80',
      'ink-70': 'c-i70',
      'ink-60': 'c-i60',
      'ink-50': 'c-i50',
      'ink-40': 'c-i40',
      'ink-30': 'c-i30',
    };
    if (m[style.fg]) cls.push(m[style.fg]);
  }
  if (style.weight) {
    const m: Record<string, string> = {
      '400': 'fw400',
      '500': 'fw500',
      '600': 'fw600',
      '700': 'fw700',
      '800': 'fw800',
    };
    if (m[style.weight]) cls.push(m[style.weight]);
  }
  if (style.align) {
    const m: Record<string, string> = {
      left: 'ta-left',
      center: 'ta-center',
      right: 'ta-right',
    };
    if (m[style.align]) cls.push(m[style.align]);
  }
  if (style.radius) {
    const m: Record<string, string> = {
      '4px': 'r-sm',
      '6px': 'r-sm',
      '8px': 'r-md',
      '12px': 'r-lg',
      '9999px': 'r-full',
    };
    if (m[style.radius]) cls.push(m[style.radius]);
  }
  if (style.family === 'mono') cls.push('mono');
  if (style.label) cls.push('label');
  if (style.media) cls.push('v-media');
  if (style.measure === 'text') cls.push('max-w-text');
  if (style.bg) {
    const m: Record<string, string> = {
      'paper-10': 'bg-p10',
      'paper-20': 'bg-p20',
      'ink-100': 'bg-i100',
    };
    if (m[style.bg]) cls.push(m[style.bg]);
  }
  if (style.pad !== undefined) {
    const m: Record<number, string> = {
      0: 'p1',
      1: 'p2',
      2: 'p3',
      3: 'p4',
      4: 'p6',
      5: 'py12',
      6: 'p16',
    };
    if (m[style.pad]) cls.push(m[style.pad]);
  }
  return cls.join(' ');
}

const route = useRoute();
const router = useRouter();

const STEPS = [
  { id: 'intent', label: 'Intent', icon: '⌘', desc: 'What you want' },
  { id: 'parse', label: 'Parse', icon: '⧉', desc: 'Structured meaning' },
  { id: 'ir', label: 'IR', icon: '◇', desc: 'Typed substrate' },
  { id: 'fold', label: 'Fold', icon: '⊞', desc: 'Data resolved' },
  { id: 'render', label: 'Render', icon: '◉', desc: 'Live page' },
  { id: 'ssg', label: 'Export', icon: '⬇', desc: 'Static HTML' },
] as const;

const stepIndex = ref(0);
const intent = ref('a restaurant called Marios with pizza pasta salad burrata');
const isGenerating = ref(false);
const generated = ref(false);
const copyLabel = ref('Copy HTML');

const parsed = computed(() => {
  if (!intent.value.trim()) return null;
  const raw = intent.value.trim();
  const lower = raw.toLowerCase();
  let archetype = 'landing';
  if (/(restaurant|cafe|pizza|burger|food|menu)/.test(lower))
    archetype = 'restaurant';
  else if (/(portfolio|artist|designer|studio)/.test(lower))
    archetype = 'portfolio';
  else if (/(shop|store|sell|product)/.test(lower)) archetype = 'shop';
  else if (/(saas|app|software|tool)/.test(lower)) archetype = 'saas';
  let name = 'Untitled';
  const nameMatch = raw.match(
    /(?:called|named|for)\s+["']?([A-Z][A-Za-z0-9'\s]{1,40})["']?/,
  );
  if (nameMatch) name = nameMatch[1].trim();
  const params: Record<string, string> = {};
  const itemsMatch = raw.match(
    /(?:with|featuring|including|offering)\s+(.+?)(?:\.|$)/i,
  );
  if (itemsMatch) params.items = itemsMatch[1].trim();
  return { archetype, name, params, raw };
});

const irApp = computed((): App | null => {
  if (!generated.value) return null;
  return parseIntent(intent.value);
});

const rtResult = computed((): Rt | null => {
  if (!irApp.value) return null;
  return fold(irApp.value);
});

const ssgResult = computed(() => {
  if (!irApp.value || !rtResult.value) return null;
  return compileSSG(irApp.value, rtResult.value, {
    title: parsed.value?.name || 'Page',
    inlineCss: true,
  });
});

const stats = computed(() => {
  if (!irApp.value || !rtResult.value) return null;
  let nodes = 0;
  function count(k: NodeKindData) {
    nodes++;
    for (const c of kidsOf(k)) count(c.k);
  }
  count(irApp.value.root.k);
  return {
    nodes,
    cells: irApp.value.cells.length,
    edges: irApp.value.edges.length,
    slots: Object.keys(rtResult.value.slots).length,
    bytes: ssgResult.value?.stats.bytes ?? 0,
  };
});

const cellsSummary = computed(() => {
  if (!irApp.value) return '';
  return irApp.value.cells
    .map((c) => {
      const init = c.init as any;
      return `${c.id}: ${init && init.items ? 'List<' + init.items.length + '>' : c.ty.kind}`;
    })
    .join('\n');
});

const edgesSummary = computed(() => {
  if (!irApp.value) return '';
  return irApp.value.edges
    .map(
      (e) =>
        `${e.src.kind === 0 ? 'cell:' + e.src.id : 'field:' + (e.src as any).name} → ${e.dst}`,
    )
    .join('\n');
});

const slotsSummary = computed(() => {
  if (!rtResult.value) return '';
  return Object.entries(rtResult.value.slots)
    .flatMap(([nid, slots]) =>
      Object.entries(slots).map(
        ([s, v]) =>
          `${nid}.${s} = "${v.slice(0, 40)}${v.length > 40 ? '…' : ''}"`,
      ),
    )
    .join('\n');
});

const cellValuesSummary = computed(() => {
  if (!rtResult.value) return '';
  return Object.entries(rtResult.value.cells)
    .map(([id, v]) => {
      return `${id}: ${v.kind === ValKind.VList ? '[' + v.items.length + ' items]' : v.kind === ValKind.VStr ? '"' + v.s.slice(0, 30) + '"' : v.kind}`;
    })
    .join('\n');
});

function kidsOf(k: NodeKindData): ChildEntry[] {
  if ('kids' in k) return k.kids;
  return [];
}

function goStep(i: number) {
  stepIndex.value = i;
  router.replace({ hash: `#${STEPS[i].id}` });
}

function nextStep() {
  if (stepIndex.value < STEPS.length - 1) goStep(stepIndex.value + 1);
}
function prevStep() {
  if (stepIndex.value > 0) goStep(stepIndex.value - 1);
}

async function generate() {
  if (!intent.value.trim()) return;
  isGenerating.value = true;
  await new Promise((r) => setTimeout(r, 400));
  generated.value = true;
  isGenerating.value = false;
  goStep(1);
}

function regenerate() {
  generated.value = false;
  stepIndex.value = 0;
  router.replace({ hash: '' });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function irTreeSummary(app: App): string {
  const lines: string[] = [];
  function walk(k: NodeKindData, depth: number) {
    const indent = '  '.repeat(depth);
    const kind = NodeKind[k.kind];
    if (k.kind === NodeKind.NText)
      lines.push(
        `${indent}${kind}("${k.content.slice(0, 30)}${k.content.length > 30 ? '…' : ''}")`,
      );
    else if (k.kind === NodeKind.NButton)
      lines.push(`${indent}${kind}("${k.label}")`);
    else if (k.kind === NodeKind.NStack)
      lines.push(
        `${indent}${kind}(${k.dir === 0 ? 'H' : 'V'}, [${k.kids.length}])`,
      );
    else if (k.kind === NodeKind.NGrid)
      lines.push(`${indent}Grid(${[2, 3, 4, 6][k.c]}cols, [${k.kids.length}])`);
    else if (k.kind === NodeKind.NEach)
      lines.push(`${indent}Each(src:${k.src}, [${k.kids.length}])`);
    else lines.push(`${indent}${kind}`);
    for (const c of kidsOf(k)) walk(c.k, depth + 1);
  }
  walk(app.root.k, 0);
  return lines.join('\n');
}

function downloadHtml() {
  if (!ssgResult.value) return;
  const blob = new Blob([ssgResult.value.html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(parsed.value?.name || 'page').toLowerCase().replace(/\s+/g, '-')}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

function copyHtml() {
  if (ssgResult.value?.html && navigator.clipboard) {
    navigator.clipboard.writeText(ssgResult.value.html);
    copyLabel.value = 'Copied!';
    setTimeout(() => {
      copyLabel.value = 'Copy HTML';
    }, 2000);
  }
}

const examples = [
  'a restaurant called Marios with pizza pasta salad burrata',
  'a saas called Pulse with typed IR edge runtime BYOK',
  'a shop called Goods with t-shirt hoodie cap mug',
  'a portfolio for Studio North with branding web app editorial',
  'a fitness studio called Move with yoga HIIT strength pilates',
];

function syncFromHash() {
  const hash = route.hash.replace('#', '');
  const idx = STEPS.findIndex((s) => s.id === hash);
  if (idx >= 0) stepIndex.value = idx;
}
onMounted(syncFromHash);
watch(() => route.hash, syncFromHash);
</script>

<style scoped>
.story-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--p10);
}

.story-nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--i12);
  padding: 10px 24px;
  display: flex;
  align-items: center;
  gap: 20px;
}
.story-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex-shrink: 0;
}
.brand-mark { font-size: 18px; color: var(--i100); }
.brand-name { font-size: 16px; font-weight: 700; letter-spacing: -0.02em; color: var(--i100); }

.story-steps {
  display: flex;
  align-items: center;
  gap: 0;
  flex: 1;
  overflow-x: auto;
}
.story-step-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
  opacity: 0.5;
}
.story-step-btn:disabled { cursor: default; opacity: 0.25; }
.story-step-btn.step-active { opacity: 1; background: var(--i8); }
.story-step-btn.step-done { opacity: 0.7; }
.story-step-btn.step-done:hover { opacity: 1; background: var(--i8); }
.step-icon { font-size: 14px; }
.step-info { display: flex; flex-direction: column; align-items: flex-start; }
.step-name { font-size: 12px; font-weight: 600; color: var(--i100); }
.step-desc { font-size: 10px; color: var(--i50); }
.step-arrow { color: var(--i20); margin: 0 4px; font-size: 12px; }

.story-reset {
  background: none;
  border: 1px solid var(--i15);
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--i50);
  cursor: pointer;
  flex-shrink: 0;
}
.story-reset:hover { border-color: var(--i100); color: var(--i100); }

.story-main {
  flex: 1;
  padding: 48px 24px;
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
}
.story-section {
  animation: fadeSlideIn 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.step-header { text-align: center; margin-bottom: 36px; }
.step-h2 {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--i100);
  margin: 0 0 8px;
}
.step-p {
  font-size: 14px;
  color: var(--i50);
  max-width: 520px;
  margin: 0 auto;
  line-height: 1.6;
}
.step-p code {
  font-family: ui-monospace, monospace;
  font-size: 12px;
  background: var(--i8);
  padding: 1px 6px;
  border-radius: 4px;
  color: var(--i70);
}

.story-intent-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 32px;
}
.step-hero { text-align: center; margin-bottom: 36px; }
.step-title {
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.05;
  color: var(--i100);
  margin: 0 0 12px;
}
.step-sub {
  font-size: 15px;
  color: var(--i50);
  max-width: 460px;
  margin: 0;
  line-height: 1.6;
}

.intent-input-wrap {
  display: flex;
  gap: 8px;
  max-width: 560px;
  width: 100%;
  margin-bottom: 20px;
}
.intent-input {
  flex: 1;
  border: 1px solid var(--i20);
  border-radius: 12px;
  padding: 14px 18px;
  font-size: 15px;
  font-family: inherit;
  color: var(--i100);
  background: var(--p10);
  outline: none;
  transition: border-color 0.15s;
}
.intent-input:focus { border-color: var(--i100); }
.intent-input::placeholder { color: var(--i40); }
.intent-generate {
  background: var(--i100);
  color: var(--p10);
  border: none;
  padding: 14px 24px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.15s;
}
.intent-generate:hover { opacity: 0.85; }
.intent-generate:disabled { opacity: 0.35; cursor: default; }

.intent-examples {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  max-width: 560px;
  margin-bottom: 36px;
}
.examples-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--i40);
  margin-right: 4px;
}

.step-connection {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 28px 0;
  width: 100%;
  max-width: 560px;
}
.connection-line { flex: 1; height: 1px; background: var(--i15); }
.connection-label { font-size: 11px; color: var(--i35); font-weight: 500; white-space: nowrap; }

.archetype-showcase { margin-top: 12px; }
.arch-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: var(--i8);
  border-radius: 10px;
  font-size: 13px;
  font-family: ui-monospace, monospace;
}
.arch-name { font-weight: 700; color: var(--i100); }
.arch-arrow { color: var(--i30); }
.arch-result { color: var(--i60); }

.panel-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 32px;
}
.panel-left, .panel-right { min-width: 0; }
.panel-h3 {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--i40);
  margin: 0 0 8px;
}
.code-block {
  font-family: ui-monospace, "SF Mono", "Cascadia Code", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: var(--i70);
  background: var(--p10);
  border: 1px solid var(--i12);
  border-radius: 10px;
  padding: 16px;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}
.code-sm { font-size: 11px; max-height: 320px; }
.ir-subsection { margin-bottom: 16px; }
.ir-subsection:last-child { margin-bottom: 0; }

.render-preview { margin-bottom: 32px; }
.render-frame {
  border: 1px solid var(--i12);
  border-radius: 12px;
  overflow: hidden;
  background: var(--p10);
}
.render-inner { padding: 0; min-height: 300px; }

.ssg-stats {
  display: flex;
  gap: 0;
  border: 1px solid var(--i12);
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
}
.ssg-stat {
  flex: 1;
  padding: 18px 0;
  text-align: center;
  border-right: 1px solid var(--i10);
}
.ssg-stat:last-child { border-right: none; }
.ssg-stat-highlight { background: var(--i100); }
.ssg-stat-highlight .ssg-num { color: var(--p10); }
.ssg-stat-highlight .ssg-label { color: var(--i30); }
.ssg-num {
  display: block;
  font-size: 24px;
  font-weight: 800;
  color: var(--i100);
  letter-spacing: -0.02em;
  line-height: 1;
  margin-bottom: 3px;
}
.ssg-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--i40);
}

.ssg-code-wrap {
  border: 1px solid var(--i12);
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
}
.ssg-code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--p20);
  border-bottom: 1px solid var(--i10);
}
.ssg-filename {
  font-size: 11px;
  font-weight: 600;
  font-family: ui-monospace, monospace;
  color: var(--i60);
}
.ssg-note { font-size: 10px; color: var(--i35); }
.ssg-code {
  padding: 16px;
  margin: 0;
  font-family: ui-monospace, "SF Mono", monospace;
  font-size: 11px;
  line-height: 1.6;
  color: var(--i70);
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 350px;
  overflow-y: auto;
}

.ssg-actions { display: flex; gap: 8px; margin-bottom: 24px; }
.ssg-btn {
  border: 1px solid var(--i15);
  background: var(--p10);
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--i70);
  cursor: pointer;
  transition: all 0.12s;
}
.ssg-btn:hover { border-color: var(--i100); color: var(--i100); }
.ssg-btn-primary {
  background: var(--i100);
  color: var(--p10);
  border-color: var(--i100);
}
.ssg-btn-primary:hover {
  background: var(--i90);
  border-color: var(--i90);
  color: var(--p10);
}

.story-reset-wrap {
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid var(--i10);
}
.story-start-over {
  background: none;
  border: none;
  font-size: 13px;
  color: var(--i40);
  cursor: pointer;
  font-weight: 500;
}
.story-start-over:hover { color: var(--i80); }

.story-footer {
  position: sticky;
  bottom: 0;
  z-index: 50;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  border-top: 1px solid var(--i12);
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}
.nav-btn {
  border: 1px solid var(--i15);
  background: var(--p10);
  padding: 8px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--i70);
  cursor: pointer;
  transition: all 0.12s;
}
.nav-btn:hover:not(:disabled) { border-color: var(--i100); color: var(--i100); }
.nav-btn:disabled { opacity: 0.3; cursor: default; }
.nav-btn-next {
  background: var(--i100);
  color: var(--p10);
  border-color: var(--i100);
}
.nav-btn-next:hover:not(:disabled) {
  background: var(--i90);
  border-color: var(--i90);
  color: var(--p10);
}
.nav-progress {
  font-size: 11px;
  font-family: ui-monospace, monospace;
  color: var(--i40);
  letter-spacing: 0.05em;
}

@media (max-width: 768px) {
  .story-nav { padding: 8px 12px; gap: 10px; }
  .story-steps { gap: 0; }
  .story-step-btn .step-desc { display: none; }
  .story-step-btn { padding: 4px 8px; }
  .step-arrow { margin: 0 2px; }
  .story-main { padding: 24px 12px; }
  .panel-split { grid-template-columns: 1fr; gap: 12px; }
  .ssg-stats { flex-wrap: wrap; }
  .ssg-stat { min-width: 80px; }
  .intent-input-wrap { flex-direction: column; }
  .step-h2 { font-size: 22px; }
}
</style>
