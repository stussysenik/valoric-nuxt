<script setup lang="ts">
import type { App } from '@valoric/kernel/ir';
import { fold, type Rt } from '@valoric/kernel/runtime';

const props = defineProps<{
  generations: Array<{
    id: string;
    intent: string;
    app: App;
    rt: Rt;
    createdAt: number;
  }>;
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

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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
</script>

<template>
  <div class="gen-history">
    <div class="history-header">
      <span class="history-title">History</span>
      <span class="history-count">{{ generations.length }}</span>
    </div>

    <div v-if="generations.length === 0" class="history-empty">
      <p>Your generated pages will appear here.</p>
      <p class="history-hint">Type a description above and hit generate.</p>
    </div>

    <div v-else class="history-list">
      <div
        v-for="gen in generations"
        :key="gen.id"
        class="history-item"
        @click="emit('load', gen)"
      >
        <div class="history-item-main">
          <span class="history-intent">{{ gen.intent }}</span>
          <span class="history-meta">
            {{ nodeCount(gen.app) }} nodes · {{ formatTime(gen.createdAt) }}
          </span>
        </div>
        <button
          class="history-remove"
          @click.stop="emit('remove', gen.id)"
          title="Remove"
        >×</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gen-history {
  width: 320px;
  min-width: 320px;
  height: 100%;
  background: var(--paper-10);
  border-right: 1px solid var(--ink-12);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--ink-10);
}

.history-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-50);
}

.history-count {
  font-size: 11px;
  font-weight: 600;
  font-family: monospace;
  color: var(--ink-30);
  background: var(--ink-8);
  padding: 2px 7px;
  border-radius: 999px;
}

.history-empty {
  padding: 28px 18px;
  text-align: center;
  color: var(--ink-40);
  font-size: 13px;
  line-height: 1.6;
}

.history-hint {
  font-size: 11px;
  color: var(--ink-30);
  margin-top: 6px;
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.history-item {
  display: flex;
  align-items: stretch;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.12s;
  margin-bottom: 2px;
}

.history-item:hover {
  background: var(--ink-8);
}

.history-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.history-intent {
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-80);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-meta {
  font-size: 10px;
  color: var(--ink-35);
  font-family: monospace;
}

.history-remove {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--ink-30);
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.1s;
  opacity: 0;
}

.history-item:hover .history-remove {
  opacity: 1;
}

.history-remove:hover {
  background: color-mix(in srgb, #dc2626 12%, transparent);
  color: #dc2626;
}
</style>
