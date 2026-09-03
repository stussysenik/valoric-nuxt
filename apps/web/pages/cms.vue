<template>
  <BuilderView
    :current-app="currentApp"
    :rt="rt"
    :active-demo="activeDemo"
    :demos="demos"
    :view-mode="viewMode"
    :selected-id="selectedId"
    :hovered-id="hoveredId"
    :device-width="deviceWidth"
    :can-undo="canUndo"
    :can-redo="canRedo"
    :status-text="statusText"
    :show-export="showExport"
    :exported-html="exportedHtml"
    :export-stats="exportStats"
    :copy-state="copyState"
    :share-url="shareUrl"
    :copied-link="copiedLink"
    :transitioning="transitioning"
    :generations="generations"
    :active-generation-id="activeGenerationId"
    :device-presets="devicePresets"
    :intent="intent"
    :generating="generating"
    :placeholder="activePlaceholder"
    @update:intent="(v) => { intent = v; }"
    @submit="onSubmit"
    @back-to-land="goHome"
    @undo="undo"
    @redo="redo"
    @set-device="setDevice"
    @export-html="exportHTML"
    @close-export="closeExport"
    @download-html="downloadHTML"
    @copy-export="copyExport"
    @copy-link="copyLink"
    @mutate="handleMutate"
    @select="handleSelect"
    @text-edit="onTextEdit"
    @load-generation="loadGeneration"
    @remove-generation="removeGeneration"
    @set-view-mode="setViewMode"
    @select-demo="selectDemo"
  />
</template>

<script setup lang="ts">
import { getDemo } from '@valoric/kernel/demos';

const router = useRouter();

const {
  currentApp,
  rt,
  activeDemo,
  viewMode,
  selectedId,
  hoveredId,
  deviceWidth,
  canUndo,
  canRedo,
  undo,
  redo,
  statusText,
  showExport,
  exportedHtml,
  exportStats,
  copyState,
  shareUrl,
  copiedLink,
  transitioning,
  generations,
  activeGenerationId,
  devicePresets,
  intent,
  generating,
  activePlaceholder,
  onSubmit,
  setDevice,
  exportHTML,
  closeExport,
  downloadHTML,
  copyExport,
  copyLink,
  handleMutate,
  handleSelect,
  onTextEdit,
  loadGeneration,
  removeGeneration,
  loadDemo,
  demos,
} = useValoricApp();

function goHome() {
  router.push('/');
}

function setViewMode(mode: 'edit' | 'preview') {
  viewMode.value = mode;
}

function selectDemo(demoId: string) {
  const demo = getDemo(demoId);
  if (demo) loadDemo(demo);
}
</script>
