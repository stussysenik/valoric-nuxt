<script setup lang="ts">
import {
  type ChildEntry,
  type Node,
  NodeKind,
  NodeKindData,
  Role,
  ValKind,
} from '@valoric/kernel/ir';
import {
  gapToClass,
  nodeKindToClasses,
  roleToTag,
  styleToClasses,
} from '@valoric/kernel/render';
import {
  getCell,
  type Rt,
  resolveSlot,
  valToStr,
} from '@valoric/kernel/runtime';
import { computed } from 'vue';

const props = defineProps<{
  node: Node;
  rt: Rt;
  editMode: boolean;
  nodeId?: string;
  instancePrefix?: string;
}>();

const emit = defineEmits<{
  textEdit: [nodeId: string, text: string];
}>();

const k = computed(() => props.node.k);

const nid = computed(() => {
  if (props.instancePrefix)
    return `${props.instancePrefix}__${props.nodeId ?? 'root'}`;
  return props.nodeId ?? 'root';
});

const textContent = computed(() => {
  const fromSlot = resolveSlot(props.rt, nid.value, 'text');
  if (fromSlot) return fromSlot;
  if (k.value.kind === NodeKind.NText) return k.value.content;
  return '';
});

const labelContent = computed(() => {
  const fromSlot = resolveSlot(props.rt, nid.value, 'label');
  if (fromSlot) return fromSlot;
  if (k.value.kind === NodeKind.NButton) return k.value.label;
  return '';
});

const containerClasses = computed(() => nodeKindToClasses(k.value));

const children = computed((): ChildEntry[] => {
  switch (k.value.kind) {
    case NodeKind.NStack:
      return k.value.kids;
    case NodeKind.NEach:
      return k.value.kids;
    case NodeKind.NGrid:
      return k.value.kids;
    case NodeKind.NScreen:
      return k.value.kids;
    default:
      return [];
  }
});

const eachItems = computed(() => {
  if (k.value.kind !== NodeKind.NEach) return [];
  const cell = getCell(props.rt, k.value.src);
  if (cell.kind === ValKind.VList) return cell.items;
  return [];
});

function getRoleTag(role?: Role): string {
  return roleToTag(role ?? Role.RNone);
}

function onTextEdit(event: Event) {
  const text = (event.target as HTMLElement).textContent ?? '';
  emit('textEdit', nid.value, text);
}

function forwardEdit(nodeId: string, text: string) {
  emit('textEdit', nodeId, text);
}
</script>

<template>
  <!-- NText -->
  <component
    v-if="k.kind === NodeKind.NText"
    :is="getRoleTag(node.role)"
    :class="['v-text', ...styleToClasses(node.style)]"
    :data-role="node.role !== undefined ? Role[node.role].toLowerCase() : undefined"
    :contenteditable="editMode"
    @blur="onTextEdit"
  >{{ textContent }}</component>

  <!-- NButton -->
  <button
    v-else-if="k.kind === NodeKind.NButton"
    :class="['v-button', ...styleToClasses(node.style)]"
  >{{ labelContent }}</button>

  <!-- NInput -->
  <input
    v-else-if="k.kind === NodeKind.NInput"
    class="v-input"
    :placeholder="k.placeholder"
    :class="styleToClasses(node.style)"
  />

  <!-- NImg -->
  <img
    v-else-if="k.kind === NodeKind.NImg"
    :src="k.src"
    :alt="k.alt"
    :class="styleToClasses(node.style)"
  />

  <!-- NStack -->
  <div
    v-else-if="k.kind === NodeKind.NStack"
    :class="['v-node', 'v-stack', ...containerClasses, ...styleToClasses(node.style)]"
  >
    <ValoricNode
      v-for="child in children"
      :key="child.id"
      :node="{ id: child.id, k: child.k, style: child.style, role: child.role }"
      :rt="rt"
      :edit-mode="editMode"
      :node-id="child.id"
      :instance-prefix="instancePrefix"
      @text-edit="forwardEdit"
    />
  </div>

  <!-- NGrid -->
  <div
    v-else-if="k.kind === NodeKind.NGrid"
    :class="['v-node', 'v-grid', ...containerClasses, ...styleToClasses(node.style)]"
  >
    <ValoricNode
      v-for="child in children"
      :key="child.id"
      :node="{ id: child.id, k: child.k, style: child.style, role: child.role }"
      :rt="rt"
      :edit-mode="editMode"
      :node-id="child.id"
      :instance-prefix="instancePrefix"
      @text-edit="forwardEdit"
    />
  </div>

  <!-- NEach: instantiate template per item -->
  <div
    v-else-if="k.kind === NodeKind.NEach"
    :class="['v-node', 'v-each', ...styleToClasses(node.style)]"
  >
    <ValoricNode
      v-for="(_item, i) in eachItems"
      :key="i"
      :node="{ id: children[0]?.id ?? 'item', k: children[0]?.k ?? { kind: NodeKind.NText, content: '' }, style: children[0]?.style, role: children[0]?.role }"
      :rt="rt"
      :edit-mode="editMode"
      :node-id="children[0]?.id ?? 'item'"
      :instance-prefix="`${nid}__${i}`"
      @text-edit="forwardEdit"
    />
  </div>

  <!-- NScreen -->
  <div
    v-else-if="k.kind === NodeKind.NScreen"
    :class="['v-node', 'v-screen', ...containerClasses, ...styleToClasses(node.style)]"
  >
    <ValoricNode
      v-for="child in children"
      :key="child.id"
      :node="{ id: child.id, k: child.k, style: child.style, role: child.role }"
      :rt="rt"
      :edit-mode="editMode"
      :node-id="child.id"
      :instance-prefix="instancePrefix"
      @text-edit="forwardEdit"
    />
  </div>

  <!-- NCheckout -->
  <div
    v-else-if="k.kind === NodeKind.NCheckout"
    :class="['v-node', ...styleToClasses(node.style)]"
  >
    <span>{{ k.label }}</span>
  </div>

  <!-- Fallback -->
  <div v-else :class="['v-node', ...styleToClasses(node.style)]">
    <ValoricNode
      v-for="child in children"
      :key="child.id"
      :node="{ id: child.id, k: child.k, style: child.style, role: child.role }"
      :rt="rt"
      :edit-mode="editMode"
      :node-id="child.id"
      :instance-prefix="instancePrefix"
      @text-edit="forwardEdit"
    />
  </div>
</template>
