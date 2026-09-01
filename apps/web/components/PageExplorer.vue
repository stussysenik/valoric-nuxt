<script setup lang="ts">
import type { App } from '@valoric/kernel/ir';
import { fold, type Rt } from '@valoric/kernel/runtime';
import { computed, ref } from 'vue';

const props = defineProps<{
  generations: Array<{
    id: string;
    intent: string;
    app: App;
    rt: Rt;
    createdAt: number;
  }>;
  activeId?: string | null;
}>();

const emit = defineEmits<{
  load: [
    generation: {
      id: string;
      intent: string;
      app: App;
      rt: Rt;
      createdAt: number;
    },
  ];
  remove: [id: string];
}>();

const scrollContainer = ref<HTMLElement | null>(null);

function scrollBy(direction: 1 | -1) {
  if (!scrollContainer.value) return;
  const amount = 280;
  scrollContainer.value.scrollBy({
    left: direction * amount,
    behavior: 'smooth',
  });
}

function nodeCount(app: App): number {
  let count = 0;
  function walk(k: any) {
    count++;
    if (k.kids) for (const c of k.kids) walk(c.k);
  }
  walk(app.root.k);
  return count;
}

function archetypeLabel(app: App): string {
  const k = app.root.k;
  if (k.kind === 0) {
    const kids = k.kids;
    if (kids.length > 6) return 'landing';
    if (kids.some((c: any) => c.id.includes('pricing'))) return 'saas';
    if (kids.some((c: any) => c.id.includes('menu'))) return 'restaurant';
    if (kids.some((c: any) => c.id.includes('product'))) return 'shop';
  }
  return 'page';
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Generate a deterministic color from the app structure
function pageColor(app: App): string {
  const cells = app.cells.length;
  const edges = app.edges.length;
  const hue = (cells * 37 + edges * 73) % 360;
  return `hsl(${hue}, 12%, 94%)`;
}

function pageAccent(app: App): string {
  const cells = app.cells.length;
  const edges = app.edges.length;
  const hue = (cells * 37 + edges * 73 + 30) % 360;
  return `hsl(${hue}, 25%, 75%)`;
}

// Mini IR preview — renders a simplified tree visualization
interface MiniNode {
  kind: string;
  width: number;
  height: number;
  children?: MiniNode[];
}

function buildMiniPreview(app: App): MiniNode[] {
  function walk(k: any, depth: number): MiniNode | null {
    if (depth > 3) return null;
    const kind = getKindName(k);
    const node: MiniNode = {
      kind,
      width: kind === 'text' ? 60 + Math.random() * 30 : 100,
      height: kind === 'text' ? 6 : kind === 'button' ? 22 : 10,
    };
    if (k.kids && k.kids.length > 0 && depth < 3) {
      node.children = k.kids
        .slice(0, 4)
        .map((c: any) => walk(c.k, depth + 1))
        .filter(Boolean) as MiniNode[];
    }
    return node;
  }
  return walk(app.root.k, 0)?.children || [];
}

function getKindName(k: any): string {
  const map: Record<number, string> = {
    0: 'stack',
    1: 'text',
    2: 'button',
    3: 'input',
    4: 'grid',
    5: 'each',
    6: 'img',
    7: 'screen',
    8: 'checkout',
  };
  return map[k.kind] || 'node';
}

const hasPages = computed(() => props.generations.length > 0);
</script>

<template>
  <div v-if="hasPages" class="page-explorer">
    <!-- Scroll controls -->
    <button class="explorer-scroll explorer-scroll-left" @click="scrollBy(-1)" title="Scroll left">⟨</button>
    <button class="explorer-scroll explorer-scroll-right" @click="scrollBy(1)" title="Scroll right">⟩</button>

    <!-- Horizontal scroll container -->
    <div ref="scrollContainer" class="explorer-track">
      <div
        v-for="gen in generations"
        :key="gen.id"
        class="page-card"
        :class="{ 'page-active': gen.id === activeId }"
        @click="emit('load', gen)"
      >
        <!-- Mini visual preview -->
        <div class="page-thumb" :style="{ background: pageColor(gen.app) }">
          <div class="thumb-inner">
            <div
              v-for="(node, ni) in buildMiniPreview(gen.app)"
              :key="ni"
              class="thumb-node"
              :class="`thumb-${node.kind}`"
              :style="{
                width: `${node.width}%`,
                height: `${node.height}px`,
              }"
            >
              <div
                v-if="node.children"
                class="thumb-children"
              >
                <div
                  v-for="(child, ci) in node.children"
                  :key="ci"
                  class="thumb-child"
                  :class="`thumb-child-${child.kind}`"
                  :style="{
                    width: `${child.width}%`,
                    height: `${child.height}px`,
                  }"
                ></div>
              </div>
            </div>
          </div>
          <!-- Active indicator -->
          <div v-if="gen.id === activeId" class="page-active-dot"></div>
        </div>

        <!-- Card info -->
        <div class="page-info">
          <span class="page-intent">{{ gen.intent.slice(0, 42) }}{{ gen.intent.length > 42 ? '…' : '' }}</span>
          <span class="page-meta">
            <span class="page-archetype">{{ archetypeLabel(gen.app) }}</span>
            <span class="page-dot">·</span>
            <span class="page-nodes">{{ nodeCount(gen.app) }}n</span>
            <span class="page-dot">·</span>
            <span class="page-time">{{ formatTime(gen.createdAt) }}</span>
          </span>
        </div>

        <!-- Remove -->
        <button class="page-remove" @click.stop="emit('remove', gen.id)" title="Remove">×</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-explorer {
  position: relative;
  border-bottom: 1px solid var(--ink-10);
  background: var(--paper-10);
  padding: 0;
}

/* Scroll buttons */
.explorer-scroll {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--ink-15);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  font-size: 14px;
  color: var(--ink-60);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
.explorer-scroll:hover {
  border-color: var(--ink-100);
  color: var(--ink-100);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.explorer-scroll-left { left: 8px; }
.explorer-scroll-right { right: 8px; }

/* Track */
.explorer-track {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-behavior: smooth;
  padding: 14px 44px;
  scrollbar-width: thin;
  scrollbar-color: var(--ink-15) transparent;
}
.explorer-track::-webkit-scrollbar {
  height: 4px;
}
.explorer-track::-webkit-scrollbar-track {
  background: transparent;
}
.explorer-track::-webkit-scrollbar-thumb {
  background: var(--ink-15);
  border-radius: 2px;
}
.explorer-track::-webkit-scrollbar-thumb:hover {
  background: var(--ink-30);
}

/* Page card */
.page-card {
  flex-shrink: 0;
  width: 200px;
  border-radius: 10px;
  border: 1px solid var(--ink-10);
  background: var(--paper-10);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.page-card:hover {
  border-color: var(--ink-100);
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}
.page-active {
  border-color: var(--ink-100);
  box-shadow: 0 0 0 2px var(--ink-100);
}

/* Thumbnail */
.page-thumb {
  aspect-ratio: 4 / 3;
  position: relative;
  overflow: hidden;
}
.thumb-inner {
  width: 100%;
  height: 100%;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.thumb-node {
  border-radius: 2px;
  background: var(--ink-100);
  opacity: 0.25;
}
.thumb-text {
  opacity: 0.35;
  border-radius: 1px;
}
.thumb-button {
  opacity: 0.5;
  border-radius: 3px;
  width: 40% !important;
}
.thumb-stack {
  opacity: 0.15;
}
.thumb-grid {
  opacity: 0.2;
}
.thumb-children {
  display: flex;
  gap: 4px;
  margin-top: 4px;
  padding-left: 4px;
}
.thumb-child {
  border-radius: 1px;
  background: var(--ink-100);
  opacity: 0.2;
}
.thumb-child-text { opacity: 0.3; }
.thumb-child-button { opacity: 0.4; border-radius: 2px; }

.page-active-dot {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ink-100);
}

/* Card info */
.page-info {
  padding: 8px 10px 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.page-intent {
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-80);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}
.page-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 9px;
  font-family: ui-monospace, monospace;
  color: var(--ink-35);
}
.page-archetype {
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 600;
}
.page-dot {
  color: var(--ink-15);
}
.page-nodes, .page-time {
  color: var(--ink-30);
}

/* Remove button */
.page-remove {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(4px);
  color: var(--ink-40);
  font-size: 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.12s;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}
.page-card:hover .page-remove {
  opacity: 1;
}
.page-remove:hover {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}
</style>
