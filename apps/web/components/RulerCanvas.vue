<script setup lang="ts">
import Ruler from '@scena/ruler';
import { onMounted, onUnmounted, ref, watch } from 'vue';

const props = defineProps<{
  width?: number;
  height?: number;
  unit?: number;
  zoom?: number;
  direction?: 'horizontal' | 'vertical';
  scrollPos?: number;
}>();

const emit = defineEmits<{
  scroll: [pos: number];
}>();

const containerRef = ref<HTMLElement | null>(null);
let horizontalRuler: any = null;
let verticalRuler: any = null;

onMounted(() => {
  if (!containerRef.value) return;

  // Create ruler container
  const rulerContainer = document.createElement('div');
  rulerContainer.style.position = 'absolute';
  rulerContainer.style.top = '0';
  rulerContainer.style.left = '0';
  rulerContainer.style.width = '100%';
  rulerContainer.style.height = '100%';
  rulerContainer.style.pointerEvents = 'none';
  containerRef.value.appendChild(rulerContainer);

  const unit = props.unit || 50;
  const zoom = props.zoom || 1;

  // Horizontal ruler
  const hRulerEl = document.createElement('div');
  hRulerEl.style.position = 'absolute';
  hRulerEl.style.top = '0';
  hRulerEl.style.left = '20px';
  hRulerEl.style.right = '0';
  hRulerEl.style.height = '20px';
  hRulerEl.style.pointerEvents = 'auto';
  rulerContainer.appendChild(hRulerEl);

  horizontalRuler = new Ruler(hRulerEl, {
    type: 'horizontal',
    unit,
    zoom,
    style: {
      width: '100%',
      height: '20px',
    },
  });

  // Vertical ruler
  const vRulerEl = document.createElement('div');
  vRulerEl.style.position = 'absolute';
  vRulerEl.style.top = '20px';
  vRulerEl.style.left = '0';
  vRulerEl.style.width = '20px';
  vRulerEl.style.bottom = '0';
  vRulerEl.style.pointerEvents = 'auto';
  rulerContainer.appendChild(vRulerEl);

  verticalRuler = new Ruler(vRulerEl, {
    type: 'vertical',
    unit,
    zoom,
    style: {
      width: '20px',
      height: '100%',
    },
  });

  // Sync scroll
  const canvasEl = containerRef.value.querySelector(
    '.ruler-canvas-area',
  ) as HTMLElement;
  if (canvasEl) {
    canvasEl.addEventListener('scroll', () => {
      const scrollLeft = canvasEl.scrollLeft;
      const scrollTop = canvasEl.scrollTop;
      horizontalRuler.scroll(scrollLeft);
      verticalRuler.scroll(scrollTop);
      emit('scroll', scrollLeft);
    });
  }
});

watch(
  () => props.zoom,
  (newZoom) => {
    if (horizontalRuler) horizontalRuler.setZoom(newZoom || 1);
    if (verticalRuler) verticalRuler.setZoom(newZoom || 1);
  },
);

watch(
  () => props.unit,
  (newUnit) => {
    if (horizontalRuler) horizontalRuler.setUnit(newUnit || 50);
    if (verticalRuler) verticalRuler.setUnit(newUnit || 50);
  },
);

onUnmounted(() => {
  try {
    if (horizontalRuler) horizontalRuler.destroy?.();
  } catch {
    /* ruler lib bug: sets null.__CROACT__ */
  }
  try {
    if (verticalRuler) verticalRuler.destroy?.();
  } catch {
    /* ruler lib bug: sets null.__CROACT__ */
  }
});
</script>

<template>
  <div ref="containerRef" class="ruler-canvas-wrapper">
    <!-- Ruler corner square -->
    <div class="ruler-corner"></div>
    <!-- Canvas area (scrollable) -->
    <div class="ruler-canvas-area">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ruler-canvas-wrapper {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.ruler-corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 20px;
  height: 20px;
  background: var(--paper-10);
  border-right: 1px solid var(--ink-12);
  border-bottom: 1px solid var(--ink-12);
  z-index: 2;
}
.ruler-canvas-area {
  position: absolute;
  top: 20px;
  left: 20px;
  right: 0;
  bottom: 0;
  overflow: auto;
  z-index: 1;
}
</style>
