<script setup lang="ts">
import type { DemoConfig } from '@valoric/kernel/demos';
import type { App } from '@valoric/kernel/ir';
import type { Rt } from '@valoric/kernel/runtime';
import { defineExpose, onMounted, ref } from 'vue';

const props = defineProps<{
  currentApp: App | null;
  rt: Rt | null;
  activeDemo: DemoConfig | null;
  demos: DemoConfig[];
  viewMode: 'edit' | 'preview';
  selectedId: string | null;
  hoveredId: string | null;
  deviceWidth: number | null;
  canUndo: boolean;
  canRedo: boolean;
  statusText: string;
  showExport: boolean;
  exportedHtml: string;
  exportStats: any;
  copyState: string;
  shareUrl: string;
  copiedLink: boolean;
  transitioning: boolean;
  generations: Array<{
    id: string;
    intent: string;
    app: App;
    rt: Rt;
    createdAt: number;
  }>;
  activeGenerationId: string | null;
  devicePresets: Array<{ label: string; width: number | null }>;
  intent: string;
  generating: boolean;
  placeholder: string;
}>();

const emit = defineEmits<{
  'back-to-land': [];
  undo: [];
  redo: [];
  'set-device': [width: number | null];
  'export-html': [];
  'close-export': [];
  'download-html': [];
  'copy-export': [];
  'copy-link': [];
  mutate: [app: App];
  select: [nodeId: string | null];
  'text-edit': [nodeId: string, text: string];
  'load-generation': [gen: any];
  'remove-generation': [id: string];
  'set-view-mode': [mode: 'edit' | 'preview'];
  'update:intent': [value: string];
  submit: [];
  'select-demo': [demoId: string];
}>();

// Local UI state for the empty-state binary choice
const emptyStateMode = ref<'choose' | 'describe' | 'template'>('choose');

function resetEmptyState() {
  emptyStateMode.value = 'choose';
}

defineExpose({ resetEmptyState });

const hydrated = ref(false);
onMounted(() => {
  hydrated.value = true;
});

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
</script>

<template>
  <div class="builder-view" :class="{ 'transitioning': transitioning }" :data-hydrated="hydrated">
    <!-- Top bar -->
    <header class="builder-topbar">
      <button class="back-btn" @click="emit('back-to-land')">← Home</button>
      <div class="builder-title">
        <span class="title-name">{{ activeDemo ? activeDemo.name : 'CMS' }}</span>
        <span class="demo-badge" v-if="activeDemo">{{ activeDemo.archetype }}</span>
      </div>
      <div class="topbar-spacer"></div>
      <div class="mode-switch">
        <span class="mode-indicator" :class="{ 'mode-right': viewMode === 'preview' }"></span>
        <button class="mode-switch-btn" :class="{ 'mode-active': viewMode === 'edit' }" @click="emit('set-view-mode', 'edit')">✎ Edit</button>
        <button class="mode-switch-btn" :class="{ 'mode-active': viewMode === 'preview' }" @click="emit('set-view-mode', 'preview')">◉ Preview</button>
      </div>
      <div class="topbar-actions">
        <button class="action-btn-icon" @click="emit('undo')" :disabled="!canUndo" title="Undo">↩</button>
        <button class="action-btn-icon" @click="emit('redo')" :disabled="!canRedo" title="Redo">↪</button>
        <div class="device-switcher">
          <button
            v-for="preset in devicePresets"
            :key="preset.label"
            class="device-btn"
            :class="{ 'device-active': deviceWidth === preset.width }"
            @click="emit('set-device', preset.width)"
            :title="preset.label"
          >
            <span v-if="preset.label === 'Desktop'">▣</span>
            <span v-else-if="preset.label === 'Tablet'">▭</span>
            <span v-else>▯</span>
          </button>
        </div>
        <button class="action-btn" @click="emit('copy-link')" :title="copiedLink ? 'Copied!' : 'Copy shareable link'">{{ copiedLink ? '✓ Link copied' : '⇗ Share' }}</button>
        <span class="status-pill">{{ statusText }}</span>
        <button class="action-btn action-btn-accent" @click="emit('export-html')">Export</button>
      </div>
    </header>

    <!-- Horizontal page explorer -->
    <PageExplorer
      :generations="generations"
      :active-id="activeGenerationId"
      @load="(gen) => emit('load-generation', gen)"
      @remove="(id) => emit('remove-generation', id)"
    />

    <!-- Body: side panel + canvas -->
    <div class="builder-body">
      <Transition name="panel-fade" mode="out-in">
        <BuilderPanel v-if="viewMode === 'edit' && currentApp" :key="selectedId ?? 'none'" :app="currentApp" :selected-id="selectedId" @mutate="(app) => emit('mutate', app)" @select="(id) => emit('select', id)" />
      </Transition>
      <RulerCanvas v-if="viewMode === 'edit'" :unit="50" :zoom="1">
        <div class="builder-canvas-wrap" data-edit="true">
          <div class="canvas-hint" v-if="currentApp">
            <span>Click to edit · ⌘Z undo · ⌘⇧Z redo · Del remove</span>
          </div>
          <div class="device-frame" :style="deviceWidth ? { width: `${deviceWidth}px` } : {}">
            <div class="builder-canvas">
              <ValoricNode v-if="currentApp && rt" :node="currentApp.root" :rt="rt" :edit-mode="true" :selected-id="selectedId" :hovered-id="hoveredId" :node-id="currentApp.root.id" @select="(id) => emit('select', id)" @hover="emit('select', $event)" @text-edit="(nodeId, text) => emit('text-edit', nodeId, text)" />
              <div v-else class="canvas-empty">
                <!-- Binary choice: describe vs template -->
                <div v-if="emptyStateMode === 'choose'" class="empty-choose">
                  <div class="empty-choose-icon">◇</div>
                  <p class="empty-choose-title">Start building</p>
                  <p class="empty-choose-sub">Describe something new, or start from a template.</p>
                  <div class="empty-choice-cards">
                    <button class="empty-choice-card" @click="emptyStateMode = 'describe'">
                      <span class="choice-icon">✎</span>
                      <span class="choice-label">Describe a page</span>
                      <span class="choice-desc">Type a sentence, get a page. Fully custom.</span>
                      <span class="choice-cta">Start describing →</span>
                    </button>
                    <button class="empty-choice-card" @click="emptyStateMode = 'template'">
                      <span class="choice-icon">▦</span>
                      <span class="choice-label">Use a template</span>
                      <span class="choice-desc">Start from a curated example. Edit anything.</span>
                      <span class="choice-cta">Browse templates →</span>
                    </button>
                  </div>
                </div>

                <!-- Describe mode: NLP input -->
                <div v-else-if="emptyStateMode === 'describe'" class="empty-describe">
                  <button class="empty-back" @click="emptyStateMode = 'choose'">← Back</button>
                  <div class="empty-choose-icon">✎</div>
                  <p class="empty-choose-title">Describe your page</p>
                  <p class="empty-choose-sub">What do you want to build? Be specific.</p>
                  <div class="cms-intent-wrap">
                    <input
                      :value="intent"
                      @input="emit('update:intent', ($event.target as HTMLInputElement).value)"
                      @keydown.enter="emit('submit')"
                      class="cms-intent-input"
                      :placeholder="placeholder"
                      :disabled="generating"
                      autofocus
                    />
                    <button
                      class="cms-intent-btn"
                      :disabled="!intent.trim() || generating"
                      @click="emit('submit')"
                    >
                      {{ generating ? '···' : 'Generate →' }}
                    </button>
                  </div>
                </div>

                <!-- Template mode: demo picker -->
                <div v-else-if="emptyStateMode === 'template'" class="empty-template">
                  <button class="empty-back" @click="emptyStateMode = 'choose'">← Back</button>
                  <div class="empty-choose-icon">▦</div>
                  <p class="empty-choose-title">Choose a template</p>
                  <p class="empty-choose-sub">Click any to load it into the editor.</p>
                  <div class="empty-template-grid">
                    <button
                      v-for="demo in demos"
                      :key="demo.id"
                      class="template-card"
                      @click="emit('select-demo', demo.id)"
                    >
                      <div class="template-card-preview">
                        <div class="template-mini-lines">
                          <div class="tmpl-line tmpl-line-lg"></div>
                          <div class="tmpl-line tmpl-line-sm"></div>
                          <div class="tmpl-line tmpl-line-xs"></div>
                        </div>
                      </div>
                      <div class="template-card-meta">
                        <span class="template-card-name">{{ demo.name }}</span>
                        <span class="template-card-archetype">{{ demo.archetype }}</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RulerCanvas>

      <div v-else class="builder-canvas-wrap" :class="{ 'preview-full': true }">
        <div class="device-frame" :style="(deviceWidth) ? { width: `${deviceWidth}px` } : {}">
          <div class="builder-canvas">
            <ValoricNode v-if="currentApp && rt" :node="currentApp.root" :rt="rt" :edit-mode="false" :selected-id="null" :hovered-id="null" :node-id="currentApp.root.id" @select="(id) => emit('select', id)" @hover="emit('select', $event)" @text-edit="(nodeId, text) => emit('text-edit', nodeId, text)" />
            <div v-else class="canvas-empty">
              <div class="canvas-empty-icon">◇</div>
              <p class="canvas-empty-title">No page loaded</p>
              <p class="canvas-empty-sub">Type a sentence and hit generate, or pick a demo above.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Export overlay -->
    <Transition name="fade">
      <div v-if="showExport" class="export-overlay" @click.self="emit('close-export')">
        <div class="export-modal">
          <div class="export-header"><div class="export-title"><span class="export-icon">◇</span><span>Static HTML Export</span></div><button class="export-close" @click="emit('close-export')">×</button></div>
          <div class="export-stats" v-if="exportStats"><div class="export-stat"><span class="export-stat-num">{{ exportStats.nodes }}</span><span class="export-stat-label">nodes</span></div><div class="export-stat"><span class="export-stat-num">{{ exportStats.cells }}</span><span class="export-stat-label">cells</span></div><div class="export-stat"><span class="export-stat-num">{{ exportStats.edges }}</span><span class="export-stat-label">edges</span></div><div class="export-stat"><span class="export-stat-num">{{ exportStats.slots }}</span><span class="export-stat-label">slots</span></div><div class="export-stat"><span class="export-stat-num">{{ formatBytes(exportStats.bytes) }}</span><span class="export-stat-label">self-contained</span></div></div>
          <div class="export-code-wrap"><div class="export-code-header"><span class="export-filename">index.html</span><span class="export-note">IR → HTML. No runtime. No JS.</span></div><pre class="export-code"><code>{{ exportedHtml.slice(0, 6000) }}{{ exportedHtml.length > 6000 ? '\n…' : '' }}</code></pre></div>
          <div class="export-actions"><button class="export-btn export-btn-primary" @click="emit('download-html')">↓ Download .html</button><button class="export-btn" @click="emit('copy-export')">{{ copyState }}</button></div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.builder-view { min-height: 100vh; display: flex; flex-direction: column; }
.builder-topbar { position: sticky; top: 0; z-index: 100; background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(16px); border-bottom: 1px solid var(--ink-12); padding: 10px 16px; display: flex; align-items: center; gap: 12px; }
.back-btn { background: var(--paper-10); border: 1px solid var(--ink-15); padding: 6px 13px; border-radius: 8px; font-size: 12px; font-weight: 600; color: var(--ink-60); cursor: pointer; }
.builder-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: var(--ink-100); }
.title-name { letter-spacing: -0.01em; }
.demo-badge { font-size: 10px; font-weight: 600; color: var(--ink-40); text-transform: uppercase; letter-spacing: 0.05em; padding: 2px 6px; border: 1px solid var(--ink-15); border-radius: 4px; }
.topbar-spacer { flex: 1; }
.mode-switch { display: flex; gap: 2px; background: var(--ink-8); border-radius: 9px; padding: 3px; position: relative; }
.mode-indicator { position: absolute; top: 3px; left: 3px; width: calc(50% - 3px); height: calc(100% - 6px); background: var(--paper-10); border-radius: 7px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1); z-index: 0; }
.mode-indicator.mode-right { transform: translateX(100%); }
.mode-switch-btn { border: none; background: transparent; padding: 7px 16px; border-radius: 7px; font-size: 12px; font-weight: 600; color: var(--ink-50); cursor: pointer; position: relative; z-index: 1; }
.mode-switch-btn.mode-active { color: var(--ink-100); }
.topbar-actions { display: flex; align-items: center; gap: 8px; }
.action-btn { font-size: 12px; font-weight: 600; color: var(--ink-60); padding: 6px 12px; border: 1px solid var(--ink-15); border-radius: 7px; cursor: pointer; background: var(--paper-10); }
.action-btn-icon { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-size: 14px; color: var(--ink-50); background: var(--paper-10); border: 1px solid var(--ink-15); border-radius: 6px; cursor: pointer; }
.action-btn-icon:disabled { opacity: 0.3; cursor: default; }
.action-btn-accent { background: var(--ink-100); color: var(--paper-10); border-color: var(--ink-100); }
.device-switcher { display: flex; gap: 2px; background: var(--ink-8); border-radius: 7px; padding: 3px; }
.device-btn { border: none; background: transparent; padding: 5px 9px; border-radius: 5px; font-size: 13px; color: var(--ink-40); cursor: pointer; transition: all 0.12s; }
.device-btn:hover { color: var(--ink-70); }
.device-active { background: var(--paper-10); color: var(--ink-100); box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.status-pill { font-size: 10px; font-family: monospace; color: var(--ink-40); padding: 4px 8px; background: var(--ink-8); border-radius: 4px; }
.builder-body { flex: 1; display: flex; min-height: 0; position: relative; height: calc(100vh - 60px); }
.builder-canvas-wrap { flex: 1; overflow: auto; background: radial-gradient(var(--ink-8) 1px, transparent 1px); background-size: 20px 20px; padding: 40px; display: flex; justify-content: center; align-items: flex-start; min-height: 500px; }
.builder-canvas-wrap.preview-full { padding: 0; background: var(--paper-10); }
.device-frame { width: 100%; max-width: 100%; background: var(--paper-10); border: 1px solid var(--ink-12); border-radius: 12px; box-shadow: 0 4px 40px rgba(0,0,0,0.08); overflow: hidden; }
.preview-full .device-frame { border: none; border-radius: 0; box-shadow: none; }
.device-frame { transition: width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), max-width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.builder-canvas { min-height: 400px; }
.canvas-hint { position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); z-index: 10; font-size: 10px; font-family: ui-monospace, monospace; color: var(--ink-30); background: rgba(255,255,255,0.9); backdrop-filter: blur(4px); padding: 4px 12px; border-radius: 999px; border: 1px solid var(--ink-10); pointer-events: none; white-space: nowrap; }
.canvas-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 500px; gap: 12px; }
.canvas-empty-icon { font-size: 32px; color: var(--ink-20); }
.canvas-empty-title { font-size: 15px; font-weight: 600; color: var(--ink-40); margin: 0; }
.canvas-empty-sub { font-size: 12px; color: var(--ink-30); margin: 0; text-align: center; }

/* ── Binary choice empty state ── */
.empty-choose,
.empty-describe,
.empty-template { display: flex; flex-direction: column; align-items: center; padding: 0 24px; }
.empty-choose-icon { font-size: 28px; color: var(--ink-25); margin-bottom: 8px; }
.empty-choose-title { font-size: 18px; font-weight: 700; color: var(--ink-100); margin: 0 0 4px; letter-spacing: -0.02em; }
.empty-choose-sub { font-size: 13px; color: var(--ink-40); margin: 0 0 24px; }

/* Choice cards */
.empty-choice-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; max-width: 560px; width: 100%; }
.empty-choice-card { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 20px; border: 1px solid var(--ink-12); border-radius: 12px; background: var(--paper-10); cursor: pointer; transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); text-align: left; font-family: inherit; }
.empty-choice-card:hover { border-color: var(--ink-100); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
.choice-icon { font-size: 20px; color: var(--ink-60); }
.choice-label { font-size: 14px; font-weight: 700; color: var(--ink-100); }
.choice-desc { font-size: 12px; color: var(--ink-40); line-height: 1.45; }
.choice-cta { font-size: 12px; font-weight: 600; color: var(--ink-100); margin-top: 4px; }

/* Back button */
.empty-back { align-self: flex-start; border: none; background: none; font-size: 12px; font-weight: 600; color: var(--ink-40); cursor: pointer; padding: 4px 0; margin-bottom: 16px; font-family: inherit; }
.empty-back:hover { color: var(--ink-100); }

/* Template grid */
.empty-template-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; max-width: 600px; width: 100%; margin-top: 4px; }
.template-card { border: 1px solid var(--ink-12); border-radius: 10px; background: var(--paper-10); overflow: hidden; cursor: pointer; transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); text-align: left; font-family: inherit; padding: 0; }
.template-card:hover { border-color: var(--ink-100); transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.06); }
.template-card-preview { aspect-ratio: 16 / 10; background: var(--paper-20); display: flex; align-items: center; justify-content: center; }
.template-mini-lines { display: flex; flex-direction: column; gap: 6px; padding: 16px 14px; width: 100%; }
.tmpl-line { border-radius: 2px; background: var(--ink-100); }
.tmpl-line-lg { height: 6px; width: 60%; opacity: 0.7; }
.tmpl-line-sm { height: 4px; width: 40%; opacity: 0.3; }
.tmpl-line-xs { height: 4px; width: 80%; opacity: 0.2; }
.template-card-meta { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-top: 1px solid var(--ink-8); }
.template-card-name { font-size: 12px; font-weight: 600; color: var(--ink-80); }
.template-card-archetype { font-size: 9px; font-weight: 600; color: var(--ink-30); text-transform: uppercase; letter-spacing: 0.05em; }

@media (max-width: 600px) {
  .empty-choice-cards { grid-template-columns: 1fr; }
  .empty-template-grid { grid-template-columns: repeat(2, 1fr); }
}
.cms-intent-wrap { display: flex; gap: 8px; max-width: 520px; width: 100%; margin-top: 8px; }
.cms-intent-input { flex: 1; border: 1px solid var(--ink-20); border-radius: 10px; padding: 12px 16px; font-size: 14px; font-family: inherit; color: var(--ink-100); background: var(--paper-10); outline: none; transition: border-color 0.15s; }
.cms-intent-input:focus { border-color: var(--ink-100); }
.cms-intent-input::placeholder { color: var(--ink-35); }
.cms-intent-btn { background: var(--ink-100); color: var(--paper-10); border: none; padding: 12px 20px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: opacity 0.15s; }
.cms-intent-btn:hover { opacity: 0.85; }
.cms-intent-btn:disabled { opacity: 0.35; cursor: default; }
.panel-fade-enter-active, .panel-fade-leave-active { transition: opacity 0.22s, transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1); }
.panel-fade-enter-from { opacity: 0; transform: translateX(-10px); }
.panel-fade-leave-to { opacity: 0; transform: translateX(-6px); }
.export-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 24px; }
.export-modal { background: var(--paper-10); border-radius: 16px; border: 1px solid var(--ink-15); width: 100%; max-width: 900px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.15); }
.export-header { display: flex; align-items: center; justify-content: space-between; padding: 18px 24px; border-bottom: 1px solid var(--ink-12); }
.export-title { display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 700; color: var(--ink-100); }
.export-icon { font-size: 16px; color: var(--ink-60); }
.export-close { border: none; background: none; color: var(--ink-40); font-size: 22px; cursor: pointer; padding: 4px 8px; border-radius: 6px; }
.export-stats { display: flex; border-bottom: 1px solid var(--ink-12); padding: 0 24px; }
.export-stat { flex: 1; padding: 16px 0; text-align: center; border-right: 1px solid var(--ink-10); }
.export-stat:last-child { border-right: none; }
.export-stat-num { display: block; font-size: 20px; font-weight: 800; color: var(--ink-100); margin-bottom: 3px; }
.export-stat-label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-40); }
.export-code-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.export-code-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 24px; background: var(--paper-20); border-bottom: 1px solid var(--ink-10); }
.export-filename { font-size: 11px; font-weight: 600; font-family: ui-monospace, monospace; color: var(--ink-60); }
.export-note { font-size: 10px; color: var(--ink-35); }
.export-code { flex: 1; overflow: auto; padding: 16px 24px; margin: 0; font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.6; color: var(--ink-70); white-space: pre-wrap; word-break: break-all; max-height: 400px; }
.export-actions { display: flex; gap: 8px; padding: 16px 24px; border-top: 1px solid var(--ink-12); }
.export-btn { border: 1px solid var(--ink-15); background: var(--paper-10); padding: 9px 18px; border-radius: 8px; font-size: 12px; font-weight: 600; color: var(--ink-70); cursor: pointer; }
.export-btn:hover { border-color: var(--ink-100); color: var(--ink-100); }
.export-btn-primary { background: var(--ink-100); color: var(--paper-10); border-color: var(--ink-100); }
.export-btn-primary:hover { background: var(--ink-90); border-color: var(--ink-90); color: var(--paper-10); }
</style>
