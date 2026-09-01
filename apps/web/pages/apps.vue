<template>
  <div class="apps-page">
    <header class="apps-header">
      <NuxtLink to="/" class="apps-brand">
        <span class="brand-mark">◇</span>
        <span class="brand-name">Valoric</span>
      </NuxtLink>
      <h1 class="apps-title">Generated Apps</h1>
      <p class="apps-sub">
        Every page created in this session. Stored locally, exportable as static HTML.
      </p>
      <NuxtLink to="/cms" class="apps-cta">+ Create New</NuxtLink>
    </header>

    <div v-if="loading" class="apps-loading">
      <div class="loading-dot"></div>
      <div class="loading-dot"></div>
      <div class="loading-dot"></div>
    </div>

    <div v-else-if="apps.length === 0" class="apps-empty">
      <div class="empty-icon">◇</div>
      <p class="empty-title">No apps yet</p>
      <p class="empty-sub">Create your first page to see it here.</p>
      <NuxtLink to="/cms" class="apps-cta">Get Started</NuxtLink>
    </div>

    <div v-else class="apps-grid">
      <div
        v-for="app in apps"
        :key="app.id"
        class="app-card"
        @click="openApp(app)"
      >
        <div class="app-card-header">
          <span class="app-name">{{ app.name }}</span>
          <span class="app-archetype">{{ app.archetype }}</span>
        </div>
        <div class="app-card-body">
          <p class="app-intent">{{ app.intent }}</p>
          <div class="app-meta">
            <span>{{ app.node_count }} nodes</span>
            <span class="meta-dot">·</span>
            <span>{{ formatBytes(app.byte_size) }}</span>
            <span class="meta-dot">·</span>
            <span>{{ formatTime(app.created_at) }}</span>
          </div>
        </div>
        <div class="app-card-footer">
          <span class="app-gen-time" v-if="app.generated_ms">{{ app.generated_ms }}ms</span>
          <button class="app-delete" @click.stop="deleteApp(app.id)" title="Delete">×</button>
        </div>
      </div>
    </div>

    <footer class="apps-footer">
      <span>{{ apps.length }} app{{ apps.length !== 1 ? 's' : '' }}</span>
      <span class="dot">·</span>
      <span>Valoric v0.1</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

interface StoredApp {
  id: string;
  name: string;
  archetype: string;
  intent: string;
  created_at: number;
  node_count: number;
  byte_size: number;
  generated_ms: number | null;
}

const apps = ref<StoredApp[]>([]);
const loading = ref(true);

onMounted(async () => {
  await loadApps();
});

async function loadApps() {
  try {
    const data = await $fetch<StoredApp[]>('/api/apps?limit=100');
    apps.value = data;
  } catch {
    apps.value = [];
  } finally {
    loading.value = false;
  }
}

async function openApp(app: StoredApp) {
  // Navigate to CMS with the app loaded
  await navigateTo(`/cms?app=${app.id}`);
}

async function deleteApp(id: string) {
  if (!confirm('Delete this app?')) return;
  await $fetch(`/api/apps/${id}`, { method: 'DELETE' });
  apps.value = apps.value.filter((a) => a.id !== id);
}

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
</script>

<style scoped>
.apps-page {
  min-height: 100vh;
  background: var(--paper-10);
  padding: 0;
}

.apps-header {
  padding: 60px 40px 40px;
  text-align: center;
  border-bottom: 1px solid var(--ink-10);
  position: relative;
  overflow: hidden;
}
.apps-header::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--ink-10) 1px, transparent 1px);
  background-size: 22px 22px;
  opacity: 0.4;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(60% 50% at 50% 30%, #000, transparent);
  mask-image: radial-gradient(60% 50% at 50% 30%, #000, transparent);
}

.apps-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  text-decoration: none;
  position: relative;
}
.brand-mark { font-size: 18px; color: var(--ink-100); }
.brand-name { font-size: 18px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink-100); }

.apps-title {
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--ink-100);
  margin: 0 0 8px;
  position: relative;
}
.apps-sub {
  font-size: 14px;
  color: var(--ink-50);
  margin: 0 0 24px;
  position: relative;
}
.apps-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--ink-100);
  color: var(--paper-10);
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
  position: relative;
}
.apps-cta:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.apps-loading {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 80px;
}
.loading-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--ink-30);
  animation: bounce 1.4s infinite;
}
.loading-dot:nth-child(2) { animation-delay: 0.2s; }
.loading-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
  40% { transform: scale(1); opacity: 1; }
}

.apps-empty {
  text-align: center;
  padding: 80px 20px;
}
.empty-icon { font-size: 40px; color: var(--ink-20); margin-bottom: 12px; }
.empty-title { font-size: 18px; font-weight: 700; color: var(--ink-60); margin: 0 0 6px; }
.empty-sub { font-size: 13px; color: var(--ink-40); margin: 0 0 20px; }

.apps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  padding: 32px 40px;
  max-width: 1000px;
  margin: 0 auto;
}

.app-card {
  border: 1px solid var(--ink-12);
  border-radius: 12px;
  background: var(--paper-10);
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.app-card:hover {
  border-color: var(--ink-100);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
}

.app-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.app-name { font-size: 16px; font-weight: 700; color: var(--ink-100); letter-spacing: -0.01em; }
.app-archetype {
  font-size: 10px;
  font-weight: 600;
  color: var(--ink-40);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 3px 8px;
  border: 1px solid var(--ink-15);
  border-radius: 4px;
}

.app-card-body { flex: 1; }
.app-intent {
  font-size: 13px;
  color: var(--ink-60);
  margin: 0 0 10px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.app-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-family: ui-monospace, monospace;
  color: var(--ink-35);
}
.meta-dot { color: var(--ink-15); }

.app-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid var(--ink-8);
}
.app-gen-time { font-size: 11px; font-family: ui-monospace, monospace; color: var(--ink-30); }
.app-delete {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--ink-30);
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.12s;
}
.app-delete:hover {
  background: rgba(220, 38, 38, 0.08);
  color: #dc2626;
}

.apps-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px 40px 40px;
  font-size: 11px;
  color: var(--ink-25);
}
.dot { color: var(--ink-15); }

@media (max-width: 600px) {
  .apps-header { padding: 40px 20px 30px; }
  .apps-grid { padding: 20px; grid-template-columns: 1fr; }
}
</style>
