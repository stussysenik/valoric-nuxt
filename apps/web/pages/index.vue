<template>
  <div class="valoric-app">
    <Transition name="fade" mode="out-in">
      <div v-if="!showDemo" class="showcase-layout">
        <button class="history-toggle-btn" @click="showHistory = !showHistory" :title="showHistory ? 'Hide history' : 'Show history'">
          <span class="toggle-icon">{{ showHistory ? '⟩' : '⟨' }}</span>
          <span class="toggle-count" v-if="generations.length > 0 && !showHistory">{{ generations.length }}</span>
        </button>
        <Transition name="slide-panel">
          <GenerationHistory
            v-if="showHistory"
            :generations="generations"
            @load="loadGeneration"
            @remove="removeGeneration"
          />
        </Transition>
        <DemoShowcase @select="loadDemo">
          <template #intent-bar>
            <div class="inline-intent-bar">
              <span class="mode-toggle" @click="toggleMode" :title="mode === 'intent' ? 'Switch to URL mode' : 'Switch to intent mode'">{{ mode === 'intent' ? '⌘' : '↩' }}</span>
              <input v-model="intent" class="inline-intent-input" :placeholder="mode === 'intent' ? (inputFocused || intent ? 'a restaurant called Marios with pizza pasta salad' : activePlaceholder) : 'paste a URL to import any page'" @focus="inputFocused = true" @blur="inputFocused = false" @keydown.enter="onSubmit" />
              <button class="inline-intent-btn" :disabled="!intent.trim() || generating" @click="onSubmit">{{ generating ? '···' : mode === 'intent' ? 'generate' : 'import' }}</button>
            </div>
            <div v-if="generationError" class="intent-error">{{ generationError }}</div>
            <div v-if="generating" class="intent-progress"><span class="progress-dot"></span><span class="progress-dot"></span><span class="progress-dot"></span><span class="progress-label">Generating page…</span></div>
          </template>
        </DemoShowcase>
      </div>

      <div v-else class="builder-view" :class="{ 'transitioning': transitioning }">
        <header class="builder-topbar">
          <button class="back-btn" @click="backToShowcase">← Demos</button>
          <div class="builder-title">
            <span class="demo-position" v-if="activeDemo">{{ String(demos.findIndex((d) => d.id === activeDemo?.id) + 1).padStart(2, '0') }}</span>
            <span class="title-name">{{ activeDemo ? activeDemo.name : 'Generated' }}</span>
            <span class="demo-badge" v-if="activeDemo">{{ activeDemo.archetype }}</span>
          </div>
          <div class="topbar-spacer"></div>
          <div class="mode-switch">
            <span class="mode-indicator" :class="{ 'mode-right': viewMode === 'preview' }"></span>
            <button class="mode-switch-btn" :class="{ 'mode-active': viewMode === 'edit' }" @click="viewMode = 'edit'">✎ Edit</button>
            <button class="mode-switch-btn" :class="{ 'mode-active': viewMode === 'preview' }" @click="viewMode = 'preview'">◉ Preview</button>
          </div>
          <div class="topbar-actions">
            <button class="action-btn-icon" @click="undo" :disabled="!canUndo" title="Undo">↩</button>
            <button class="action-btn-icon" @click="redo" :disabled="!canRedo" title="Redo">↪</button>
            <div class="device-switcher">
              <button
                v-for="preset in devicePresets"
                :key="preset.label"
                class="device-btn"
                :class="{ 'device-active': deviceWidth === preset.width }"
                @click="setDevice(preset.width)"
                :title="preset.label"
              >
                <span v-if="preset.label === 'Desktop'">▣</span>
                <span v-else-if="preset.label === 'Tablet'">▭</span>
                <span v-else>▯</span>
              </button>
            </div>
            <button class="action-btn" @click="backToShowcase">+ New</button>
            <span class="status-pill">{{ statusText }}</span>
            <button class="action-btn action-btn-accent" @click="exportHTML">Export</button>
          </div>
        </header>
        <div class="builder-body">
          <Transition name="panel-fade" mode="out-in">
            <BuilderPanel v-if="viewMode === 'edit' && currentApp" :key="selectedId ?? 'none'" :app="currentApp" :selected-id="selectedId" @mutate="handleMutate" @select="handleSelect" />
          </Transition>
          <div class="builder-canvas-wrap" :data-edit="viewMode === 'edit'" :class="{ 'preview-full': viewMode === 'preview' }">
            <div class="canvas-hint" v-if="viewMode === 'edit' && currentApp">
              <span>Click to edit · ⌘Z undo · ⌘⇧Z redo · Del remove</span>
            </div>
            <div class="device-frame" :style="(viewMode === 'edit' && deviceWidth) ? { width: `${deviceWidth}px` } : {}">
              <div class="builder-canvas">
                <ValoricNode v-if="currentApp && rt" :node="currentApp.root" :rt="rt" :edit-mode="viewMode === 'edit'" :selected-id="viewMode === 'edit' ? selectedId : null" :hovered-id="viewMode === 'edit' ? hoveredId : null" :node-id="currentApp.root.id" @select="handleSelect" @hover="hoveredId = $event" @text-edit="onTextEdit" />
                <div v-else class="canvas-empty">
                  <div class="canvas-empty-icon">◇</div>
                  <p class="canvas-empty-title">No page loaded</p>
                  <p class="canvas-empty-sub">Type a sentence and hit generate, or pick a demo above.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="fade">
      <div v-if="showExport" class="export-overlay" @click.self="closeExport">
        <div class="export-modal">
          <div class="export-header"><div class="export-title"><span class="export-icon">◇</span><span>Static HTML Export</span></div><button class="export-close" @click="closeExport">×</button></div>
          <div class="export-stats" v-if="exportStats"><div class="export-stat"><span class="export-stat-num">{{ exportStats.nodes }}</span><span class="export-stat-label">nodes</span></div><div class="export-stat"><span class="export-stat-num">{{ exportStats.cells }}</span><span class="export-stat-label">cells</span></div><div class="export-stat"><span class="export-stat-num">{{ exportStats.edges }}</span><span class="export-stat-label">edges</span></div><div class="export-stat"><span class="export-stat-num">{{ exportStats.slots }}</span><span class="export-stat-label">slots</span></div><div class="export-stat"><span class="export-stat-num">{{ formatBytes(exportStats.bytes) }}</span><span class="export-stat-label">self-contained</span></div></div>
          <div class="export-code-wrap"><div class="export-code-header"><span class="export-filename">index.html</span><span class="export-note">IR → HTML. No runtime. No JS.</span></div><pre class="export-code"><code>{{ exportedHtml.slice(0, 6000) }}{{ exportedHtml.length > 6000 ? '\n…' : '' }}</code></pre></div>
          <div class="export-actions"><button class="export-btn export-btn-primary" @click="downloadHTML">↓ Download .html</button><button class="export-btn" @click="copyExport">{{ copyState }}</button></div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
// useValoricApp is auto-imported by Nuxt from composables/
// Components are auto-imported by Nuxt from components/
const {
  intent,
  mode,
  currentApp,
  rt,
  showDemo,
  transitioning,
  inputFocused,
  generations,
  showHistory,
  generating,
  generationError,
  viewMode,
  selectedId,
  hoveredId,
  deviceWidth,
  canUndo,
  canRedo,
  undo,
  redo,
  activePlaceholder,
  activeDemo,
  demos,
  showExport,
  exportedHtml,
  exportStats,
  copyState,
  devicePresets,
  statusText,
  loadDemo,
  loadGeneration,
  removeGeneration,
  setDevice,
  backToShowcase,
  onSubmit,
  toggleMode,
  handleMutate,
  handleSelect,
  onTextEdit,
  exportHTML,
  closeExport,
  downloadHTML,
  copyExport,
  formatBytes,
} = useValoricApp();
</script>

<style scoped>
@import '~/assets/main.css';

/* All original app.vue scoped styles */
.valoric-app { min-height: 100vh; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.35s ease; }
.fade-enter-from { opacity: 0; transform: translateY(16px) scale(0.98); filter: blur(2px); }
.fade-leave-to { opacity: 0; transform: translateY(-10px) scale(0.99); filter: blur(1px); }
.inline-intent-bar { display: flex; align-items: center; gap: 10px; background: var(--paper-10); border: 1px solid var(--ink-20); border-radius: 10px; padding: 6px 6px 6px 12px; }
.inline-intent-bar:focus-within { border-color: var(--ink-100); }
.mode-toggle { font-size: 14px; color: var(--ink-50); cursor: pointer; padding: 4px; border-radius: 4px; }
.inline-intent-input { flex: 1; border: none; background: transparent; font-size: 14px; font-weight: 500; color: var(--ink-100); outline: none; min-width: 0; }
.inline-intent-input::placeholder { color: var(--ink-40); font-weight: 400; }
.inline-intent-btn { background: var(--ink-100); color: var(--paper-10); border: none; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
.inline-intent-btn:disabled { opacity: 0.35; cursor: default; }
.intent-error { margin-top: 8px; font-size: 12px; color: #dc2626; text-align: center; }
.intent-progress { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; }
.progress-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ink-40); animation: pulse 1.2s infinite; }
@keyframes pulse { 0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }
.progress-label { font-size: 11px; color: var(--ink-40); font-weight: 500; margin-left: 4px; }
.showcase-layout { display: flex; min-height: 100vh; position: relative; }
.showcase-layout .showcase { flex: 1; min-width: 0; }
.history-toggle-btn { position: absolute; top: 12px; left: 12px; z-index: 50; background: var(--paper-10); border: 1px solid var(--ink-15); border-radius: 8px; padding: 6px 10px; cursor: pointer; display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--ink-50); transition: all 0.15s; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.history-toggle-btn:hover { border-color: var(--ink-100); color: var(--ink-100); }
.toggle-icon { font-size: 12px; font-weight: 600; }
.toggle-count { font-size: 10px; font-weight: 700; font-family: monospace; background: var(--ink-100); color: var(--paper-10); padding: 1px 5px; border-radius: 999px; }
.slide-panel-enter-active, .slide-panel-leave-active { transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease; }
.slide-panel-enter-from { transform: translateX(-100%); opacity: 0; }
.slide-panel-leave-to { transform: translateX(-100%); opacity: 0; }
.builder-view { min-height: 100vh; display: flex; flex-direction: column; }
.builder-topbar { position: sticky; top: 0; z-index: 100; background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(16px); border-bottom: 1px solid var(--ink-12); padding: 10px 16px; display: flex; align-items: center; gap: 12px; }
.back-btn { background: var(--paper-10); border: 1px solid var(--ink-15); padding: 6px 13px; border-radius: 8px; font-size: 12px; font-weight: 600; color: var(--ink-60); cursor: pointer; }
.builder-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: var(--ink-100); }
.title-name { letter-spacing: -0.01em; }
.demo-badge { font-size: 10px; font-weight: 600; color: var(--ink-40); text-transform: uppercase; letter-spacing: 0.05em; padding: 2px 6px; border: 1px solid var(--ink-15); border-radius: 4px; }
.demo-position { font-size: 11px; font-weight: 700; font-family: monospace; color: var(--ink-30); }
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
.builder-body { flex: 1; display: flex; min-height: 0; }
.builder-canvas-wrap { flex: 1; overflow: auto; background: radial-gradient(var(--ink-8) 1px, transparent 1px); background-size: 20px 20px; padding: 40px; display: flex; justify-content: center; align-items: flex-start; }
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
