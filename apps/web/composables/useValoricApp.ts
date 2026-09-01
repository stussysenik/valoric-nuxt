// Composable: all CMS builder state and logic
// Used by pages/cms.vue — the actual product

import { type DemoConfig, demos, getDemo } from '@valoric/kernel/demos';
import {
  type App,
  type ChildEntry,
  NodeKind,
  type NodeKindData,
} from '@valoric/kernel/ir';
import { parseIntent } from '@valoric/kernel/parser';
import { fold, type Rt } from '@valoric/kernel/runtime';
import { compile as compileSSG } from '@valoric/ssg';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  canRedo as canRedoHistory,
  canUndo as canUndoHistory,
  createHistory,
  type HistoryState,
  pushHistory,
  redo as redoHistory,
  removeNode,
  undo as undoHistory,
} from '../lib/builder';
import { applyEdit } from '../lib/edit';
import {
  buildShareUrl,
  copyShareLink,
  parseShareFromUrl,
  updateUrlForApp,
} from './useUrlState';

export function useValoricApp() {
  const intent = ref('');
  const mode = ref<'intent' | 'url'>('intent');
  const currentApp = ref<App | null>(null);
  const rt = ref<Rt | null>(null);
  const showDemo = ref(true);
  const transitioning = ref(false);
  const inputFocused = ref(false);

  // Generation history
  interface Generation {
    id: string;
    intent: string;
    app: App;
    rt: Rt;
    createdAt: number;
  }
  const STORAGE_KEY = 'valoric-generations';
  const generations = ref<Generation[]>([]);
  const showHistory = ref(true);
  const generating = ref(false);
  const generationError = ref<string | null>(null);

  function loadGenerations(): Generation[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Generation[]) : [];
  }
  function saveGenerations() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(generations.value));
  }
  function addToHistory(app: App, folded: Rt, intentText: string) {
    generations.value.unshift({
      id: `gen_${Date.now().toString(36)}`,
      intent: intentText,
      app,
      rt: folded,
      createdAt: Date.now(),
    });
    if (generations.value.length > 20) generations.value.pop();
    saveGenerations();
  }

  function loadGeneration(gen: Generation) {
    transitioning.value = true;
    activeDemo.value = null;
    activeGenerationId.value = gen.id;
    const url = new URL(window.location.href);
    url.searchParams.delete('demo');
    window.history.pushState({}, '', url.toString());
    setTimeout(() => {
      currentApp.value = gen.app;
      rt.value = gen.rt;
      initHistory(gen.app);
      showDemo.value = true;
      viewMode.value = 'edit';
      selectedId.value = null;
      lastIntentForUrl = gen.intent;
      updateUrlForApp(gen.app, gen.intent, true);
      shareUrl.value = buildShareUrl(gen.app, gen.intent);
      transitioning.value = false;
    }, 150);
  }

  function removeGeneration(id: string) {
    generations.value = generations.value.filter((g) => g.id !== id);
    saveGenerations();
  }

  // Builder state
  const viewMode = ref<'edit' | 'preview'>('edit');
  const selectedId = ref<string | null>(null);
  const hoveredId = ref<string | null>(null);
  const deviceWidth = ref<number | null>(null);

  // Undo/Redo
  const historyState = ref<HistoryState | null>(null);
  const canUndo = computed(() =>
    historyState.value ? canUndoHistory(historyState.value) : false,
  );
  const canRedo = computed(() =>
    historyState.value ? canRedoHistory(historyState.value) : false,
  );
  function initHistory(app: App) {
    historyState.value = createHistory(app);
  }
  function pushToHistory(app: App) {
    if (historyState.value)
      historyState.value = pushHistory(historyState.value, app);
  }
  function undo() {
    if (!historyState.value || !canUndoHistory(historyState.value)) return;
    historyState.value = undoHistory(historyState.value);
    currentApp.value = historyState.value.present;
    rt.value = fold(historyState.value.present);
    scheduleUrlUpdate();
  }
  function redo() {
    if (!historyState.value || !canRedoHistory(historyState.value)) return;
    historyState.value = redoHistory(historyState.value);
    currentApp.value = historyState.value.present;
    rt.value = fold(historyState.value.present);
    scheduleUrlUpdate();
  }

  // Placeholder cycling
  const placeholderExamples = [
    'a restaurant called Marios with pizza pasta salad',
    'a saas called Pulse with typed IR and edge runtime',
    'a shop called Goods with t-shirt hoodie cap mug',
    'a portfolio for Studio North with branding web app',
    'a fitness studio called Move with yoga HIIT strength',
    'an event called Merge 2025 with workshops talks',
  ];
  const activePlaceholder = ref('');
  let phIndex = 0,
    phChar = 0,
    phDeleting = false;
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

  // Demos
  const activeDemo = ref<DemoConfig | null>(null);
  function loadDemo(demo: DemoConfig) {
    transitioning.value = true;
    activeDemo.value = demo;
    activeGenerationId.value = null;
    const url = new URL(window.location.href);
    url.searchParams.set('demo', demo.id);
    window.history.pushState({}, '', url.toString());
    setTimeout(() => {
      const app = demo.build();
      currentApp.value = app;
      rt.value = fold(app);
      initHistory(app);
      showDemo.value = true;
      viewMode.value = 'edit';
      selectedId.value = null;
      lastIntentForUrl = demo.name;
      updateUrlForApp(app, demo.name, true);
      shareUrl.value = buildShareUrl(app, demo.name);
      transitioning.value = false;
    }, 150);
  }

  function backToShowcase() {
    transitioning.value = true;
    const url = new URL(window.location.href);
    url.searchParams.delete('demo');
    url.searchParams.delete('d');
    url.searchParams.delete('i');
    window.history.pushState({}, '', url.toString());
    shareUrl.value = '';
    lastIntentForUrl = '';
    activeGenerationId.value = null;
    setTimeout(() => {
      currentApp.value = null;
      rt.value = null;
      activeDemo.value = null;
      showDemo.value = false;
      selectedId.value = null;
      transitioning.value = false;
    }, 200);
  }

  // Compile — uses LLM-enhanced parsing when available
  async function compileIntent(input: string) {
    if (!input.trim()) return;
    generating.value = true;
    generationError.value = null;
    const startTime = performance.now();
    try {
      // Try LLM-enhanced generation first
      const result = await $fetch<{ app: App; mode: string }>('/api/generate', {
        method: 'POST',
        body: { intent: input },
      }).catch(() => null);
      const app = result?.app || parseIntent(input);
      const folded = fold(app);
      const generatedMs = Math.round(performance.now() - startTime);
      currentApp.value = app;
      rt.value = folded;
      activeDemo.value = null;
      activeGenerationId.value = null;
      initHistory(app);
      addToHistory(app, folded, input);

      // Persist to SQLite via server endpoint
      const appId = `app_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      $fetch('/api/apps', {
        method: 'POST',
        body: {
          id: appId,
          name: extractName(input),
          archetype: detectArchetype(input),
          intent: input,
          ir: app,
          generatedMs,
          tags: ['generated', detectArchetype(input)],
        },
      }).catch(() => {});

      showDemo.value = true;
      viewMode.value = 'edit';
      selectedId.value = null;
      intent.value = '';
      lastIntentForUrl = input;
      updateUrlForApp(app, input, true);
      shareUrl.value = buildShareUrl(app, input);
    } catch (e) {
      generationError.value =
        e instanceof Error ? e.message : 'Generation failed';
    } finally {
      generating.value = false;
    }
  }

  async function onSubmit() {
    if (mode.value === 'intent') await compileIntent(intent.value);
    else await ingestUrl(intent.value);
  }

  async function ingestUrl(url: string) {
    try {
      const domain = new URL(url.startsWith('http') ? url : `https://${url}`)
        .hostname;
      const name = domain.split('.')[0];
      await compileIntent(
        `a landing page for ${name.charAt(0).toUpperCase() + name.slice(1)} — imported from ${domain}`,
      );
    } catch {
      await compileIntent(`a landing page for ${url}`);
    }
  }

  function toggleMode() {
    mode.value = mode.value === 'intent' ? 'url' : 'intent';
    intent.value = '';
  }

  function navigateDemo(direction: 1 | -1) {
    const currentIdx = demos.findIndex((d) => d.id === activeDemo.value?.id);
    const nextIdx = currentIdx + direction;
    if (nextIdx >= 0 && nextIdx < demos.length) loadDemo(demos[nextIdx]);
  }

  function onDemoKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigateDemo(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navigateDemo(-1);
    } else if (e.key === 'Escape') {
      selectedId.value = null;
    }
  }

  function handleMutate(app: App) {
    currentApp.value = app;
    rt.value = fold(app);
    pushToHistory(app);
    scheduleUrlUpdate();
  }
  function handleSelect(nodeId: string | null) {
    selectedId.value = nodeId;
  }
  function handleDeleteSelected() {
    if (!currentApp.value || !selectedId.value) return;
    const newApp = removeNode(currentApp.value, selectedId.value);
    if (newApp !== currentApp.value) {
      currentApp.value = newApp;
      rt.value = fold(newApp);
      pushToHistory(newApp);
      selectedId.value = null;
    }
  }

  function onTextEdit(nodeId: string, text: string) {
    if (rt.value) {
      if (!rt.value.slots[nodeId]) rt.value.slots[nodeId] = {};
      rt.value.slots[nodeId].text = text;
    }
  }

  // Share
  function getShareUrl(): string {
    return activeDemo.value
      ? `${window.location.origin}?demo=${activeDemo.value.id}`
      : '';
  }
  function copyShareUrl() {
    const url = getShareUrl();
    if (url && navigator.clipboard) navigator.clipboard.writeText(url);
  }

  // SSG Export
  const showExport = ref(false);
  const exportedHtml = ref('');
  const exportedCss = ref('');
  const exportStats = ref<any>(null);
  const copyState = ref('Copy HTML');

  // URL state persistence
  const shareUrl = ref('');
  const copiedLink = ref(false);
  const activeGenerationId = ref<string | null>(null);
  let urlUpdateTimer: ReturnType<typeof setTimeout> | null = null;
  let lastIntentForUrl = '';

  function exportHTML() {
    if (!currentApp.value || !rt.value) return;
    const result = compileSSG(currentApp.value, rt.value, {
      title: activeDemo.value?.name || 'Valoric Page',
      inlineCss: true,
    });
    exportedHtml.value = result.html;
    exportedCss.value = result.css;
    exportStats.value = result.stats;
    showExport.value = true;
  }
  function closeExport() {
    showExport.value = false;
  }
  function downloadHTML() {
    if (!exportedHtml.value) return;
    const blob = new Blob([exportedHtml.value], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeDemo.value?.name || 'page').toLowerCase().replace(/\s+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }
  function copyExport() {
    if (exportedHtml.value && navigator.clipboard) {
      navigator.clipboard.writeText(exportedHtml.value);
      copyState.value = 'Copied!';
      setTimeout(() => {
        copyState.value = 'Copy HTML';
      }, 2000);
    }
  }

  // URL sync — debounced pushState so every edit becomes a history entry
  function scheduleUrlUpdate() {
    if (urlUpdateTimer) clearTimeout(urlUpdateTimer);
    urlUpdateTimer = setTimeout(() => {
      if (currentApp.value) {
        updateUrlForApp(currentApp.value, lastIntentForUrl, false);
        shareUrl.value = buildShareUrl(currentApp.value, lastIntentForUrl);
      }
    }, 600);
  }

  function setIntentForUrl(intent: string) {
    lastIntentForUrl = intent;
  }

  async function copyLink() {
    if (!currentApp.value) return;
    const ok = await copyShareLink(currentApp.value, lastIntentForUrl);
    copiedLink.value = ok;
    setTimeout(() => {
      copiedLink.value = false;
    }, 2000);
  }

  // Status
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

  // Device presets
  const devicePresets = [
    { label: 'Desktop', width: null },
    { label: 'Tablet', width: 768 },
    { label: 'Mobile', width: 375 },
  ];

  function setDevice(width: number | null) {
    deviceWidth.value = width;
  }

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  function extractName(input: string): string {
    const match = input.match(
      /(?:called|named|for)\s+["']?([A-Z][A-Za-z0-9'\s]{1,40})["']?/,
    );
    return match ? match[1].trim() : 'Untitled';
  }
  function detectArchetype(input: string): string {
    const lower = input.toLowerCase();
    if (/(restaurant|cafe|pizza|burger|food|menu)/.test(lower))
      return 'restaurant';
    if (/(portfolio|artist|designer|studio)/.test(lower)) return 'portfolio';
    if (/(shop|store|sell|product)/.test(lower)) return 'shop';
    if (/(saas|app|software|tool)/.test(lower)) return 'saas';
    return 'landing';
  }

  onMounted(() => {
    generations.value = loadGenerations();
    if (!showDemo.value) startPlaceholderCycle();
    window.addEventListener('keydown', onDemoKeydown);

    // Load demo from ?demo= query param on mount
    const urlParams = new URLSearchParams(window.location.search);
    const demoId = urlParams.get('demo');
    if (demoId) {
      const demo = getDemo(demoId);
      if (demo) {
        loadDemo(demo);
        return;
      }
    }

    // Load stored app from ?app= query param
    const appId = urlParams.get('app');
    if (appId) {
      $fetch(`/api/apps/${appId}`)
        .then((stored: any) => {
          if (stored && stored.ir_json) {
            const ir = JSON.parse(stored.ir_json) as App;
            transitioning.value = true;
            activeDemo.value = null;
            currentApp.value = ir;
            rt.value = fold(ir);
            lastIntentForUrl = stored.intent || '';
            initHistory(ir);
            shareUrl.value = buildShareUrl(ir, stored.intent || '');
            setTimeout(() => {
              showDemo.value = true;
              viewMode.value = 'edit';
              selectedId.value = null;
              transitioning.value = false;
            }, 150);
          }
        })
        .catch(() => {});
      return;
    }

    // Load from shared URL on mount
    const shared = parseShareFromUrl();
    if (shared) {
      transitioning.value = true;
      activeDemo.value = null;
      currentApp.value = shared.app;
      rt.value = shared.rt;
      lastIntentForUrl = shared.intent;
      initHistory(shared.app);
      shareUrl.value = buildShareUrl(shared.app, shared.intent);
      setTimeout(() => {
        showDemo.value = true;
        viewMode.value = 'edit';
        selectedId.value = null;
        transitioning.value = false;
      }, 150);
    }

    // Handle browser back/forward
    window.addEventListener('popstate', () => {
      const fromUrl = parseShareFromUrl();
      if (fromUrl) {
        currentApp.value = fromUrl.app;
        rt.value = fromUrl.rt;
        lastIntentForUrl = fromUrl.intent;
        initHistory(fromUrl.app);
        showDemo.value = true;
        shareUrl.value = buildShareUrl(fromUrl.app, fromUrl.intent);
      } else {
        currentApp.value = null;
        rt.value = null;
        showDemo.value = false;
        shareUrl.value = '';
      }
    });
  });
  onUnmounted(() => {
    window.removeEventListener('keydown', onDemoKeydown);
    stopPlaceholderCycle();
    if (urlUpdateTimer) clearTimeout(urlUpdateTimer);
  });

  return {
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
    exportedCss,
    exportStats,
    copyState,
    copyShareUrl,
    shareUrl,
    copiedLink,
    copyLink,
    activeGenerationId,
    setIntentForUrl,
    devicePresets,
    statusText,
    loadDemo,
    loadGeneration,
    removeGeneration,
    setDevice,
    backToShowcase,
    compileIntent,
    onSubmit,
    toggleMode,
    navigateDemo,
    handleMutate,
    handleSelect,
    handleDeleteSelected,
    onTextEdit,
    exportHTML,
    closeExport,
    downloadHTML,
    copyExport,
    formatBytes,
    kidsOf,
  };
}
