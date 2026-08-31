// ============================================================
// VALORIC BUILDER — immutable IR tree mutations
// The editing substrate. Every transform returns a new App
// so Vue reactivity fires. find/update/remove/add/reparent.
// ============================================================

import {
  type App,
  type ChildEntry,
  Cols,
  Dir,
  type Node,
  NodeKind,
  type NodeKindData,
  Role,
  SpaceRank,
  type Style,
} from '@valoric/kernel/ir';

// --- Undo/Redo ---
export interface HistoryState {
  past: App[];
  present: App;
  future: App[];
}

export function createHistory(initial: App): HistoryState {
  return { past: [], present: initial, future: [] };
}

export function pushHistory(state: HistoryState, next: App): HistoryState {
  return {
    past: [...state.past, state.present].slice(-50),
    present: next,
    future: [],
  };
}

export function undo(state: HistoryState): HistoryState {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redo(state: HistoryState): HistoryState {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
  };
}

export function canUndo(state: HistoryState): boolean {
  return state.past.length > 0;
}

export function canRedo(state: HistoryState): boolean {
  return state.future.length > 0;
}

// --- Reorder: move a child within its parent ---
export function reorderChild(
  app: App,
  nodeId: string,
  fromIndex: number,
  toIndex: number,
): App {
  function walk(node: Node): Node {
    const kids = kidsOf(node.k);
    if (kids.length > 0) {
      // Check if the target is a direct child
      const childIds = kids.map((c) => c.id);
      if (childIds.includes(nodeId)) {
        const fi = childIds.indexOf(nodeId);
        if (fi === fromIndex || fromIndex === -1) {
          const newKids = [...kids];
          const [moved] = newKids.splice(fi, 1);
          const insertAt = toIndex > fi ? toIndex : toIndex;
          newKids.splice(insertAt, 0, moved);
          return { ...node, k: withKids(node.k, newKids) };
        }
      }
      // Recurse
      let changed = false;
      const newKids = kids.map((c) => {
        const walked = walk({ id: c.id, k: c.k, style: c.style, role: c.role });
        if (walked !== c && walked.k !== c.k) changed = true;
        return walked.k === c.k ? c : { ...c, k: walked.k };
      });
      if (!changed) return node;
      return { ...node, k: withKids(node.k, newKids) };
    }
    return node;
  }
  return { ...app, root: walk(app.root) };
}

// --- Duplicate a node ---
export function duplicateNode(app: App, nodeId: string): App {
  let duped: Node | null = null;
  const newId = nextId('d');

  function cloneNode(node: Node, prefix: string): Node {
    const cloned: Node = {
      id: node.id,
      k: cloneKindData(node.k, prefix),
      style: node.style ? { ...node.style } : undefined,
      role: node.role,
    };
    if (node.id === nodeId) {
      duped = {
        id: newId,
        k: cloneKindData(node.k, 'dup'),
        style: node.style ? { ...node.style } : undefined,
        role: node.role,
      };
    }
    return cloned;
  }

  function cloneKindData(k: NodeKindData, prefix: string): NodeKindData {
    switch (k.kind) {
      case NodeKind.NStack:
        return {
          ...k,
          kids: k.kids.map((c) => ({
            ...c,
            id: `${prefix}_${c.id}`,
            k: cloneKindData(c.k, prefix),
          })),
        };
      case NodeKind.NGrid:
        return {
          ...k,
          kids: k.kids.map((c) => ({
            ...c,
            id: `${prefix}_${c.id}`,
            k: cloneKindData(c.k, prefix),
          })),
        };
      case NodeKind.NEach:
        return {
          ...k,
          kids: k.kids.map((c) => ({
            ...c,
            id: `${prefix}_${c.id}`,
            k: cloneKindData(c.k, prefix),
          })),
        };
      case NodeKind.NScreen:
        return {
          ...k,
          kids: k.kids.map((c) => ({
            ...c,
            id: `${prefix}_${c.id}`,
            k: cloneKindData(c.k, prefix),
          })),
        };
      default:
        return { ...k };
    }
  }

  // Find parent and insert after
  function walk(node: Node): Node {
    const kids = kidsOf(node.k);
    if (kids.length === 0) return cloneNode(node, 'x');
    const newKids: ChildEntry[] = [];
    for (const c of kids) {
      const childNode: Node = {
        id: c.id,
        k: c.k,
        style: c.style,
        role: c.role,
      };
      if (c.id === nodeId && duped) {
        newKids.push(c);
        newKids.push({
          id: duped.id,
          pos: c.pos,
          k: duped.k,
          style: duped.style,
          role: duped.role,
        });
      } else {
        const walked = walk(childNode);
        newKids.push(walked.k === c.k ? c : { ...c, k: walked.k });
      }
    }
    return { ...node, k: withKids(node.k, newKids) };
  }

  return { ...app, root: walk(app.root) };
}

// --- Identity ---
let idCounter = 0;
export function nextId(prefix = 'n'): string {
  idCounter += 1;
  return `${prefix}${Date.now().toString(36)}${idCounter.toString(36)}`;
}

// --- A walkable entry: either the root Node or a ChildEntry ---
export interface WalkEntry {
  node: Node;
  parent: NodeKindData | null; // null for root
  index: number; // index in parent's kids, -1 for root
}

// --- Find a node by id, returning walk context ---
export function findNode(app: App, id: string): WalkEntry | null {
  function walk(
    node: Node,
    parent: NodeKindData | null,
    index: number,
  ): WalkEntry | null {
    if (node.id === id) return { node, parent, index };
    const kids = kidsOf(node.k);
    for (let i = 0; i < kids.length; i++) {
      const childNode: Node = {
        id: kids[i].id,
        k: kids[i].k,
        style: kids[i].style,
        role: kids[i].role,
      };
      const found = walk(childNode, node.k, i);
      if (found) return found;
    }
    return null;
  }
  return walk(app.root, null, -1);
}

// --- Get kids array from a node kind ---
export function kidsOf(k: NodeKindData): ChildEntry[] {
  switch (k.kind) {
    case NodeKind.NStack:
    case NodeKind.NGrid:
    case NodeKind.NEach:
    case NodeKind.NScreen:
      return k.kids;
    default:
      return [];
  }
}

// --- Immutable update of kids array ---
function withKids(k: NodeKindData, kids: ChildEntry[]): NodeKindData {
  switch (k.kind) {
    case NodeKind.NStack:
      return { ...k, kids };
    case NodeKind.NGrid:
      return { ...k, kids };
    case NodeKind.NEach:
      return { ...k, kids };
    case NodeKind.NScreen:
      return { ...k, kids };
    default:
      return k;
  }
}

// --- Update a node by id (immutable). Updater gets the node, returns patched node. ---
export function updateNode(
  app: App,
  id: string,
  fn: (node: Node) => Node,
): App {
  function walk(node: Node): Node {
    if (node.id === id) return fn(node);
    const kids = kidsOf(node.k);
    if (kids.length === 0) return node;
    let changed = false;
    const newKids = kids.map((c) => {
      const walked = walk({
        id: c.id,
        k: c.k,
        style: c.style,
        role: c.role,
      });
      if (walked.k !== c.k) changed = true;
      return walked.k === c.k ? c : { ...c, k: walked.k };
    });
    if (!changed) return node;
    return { ...node, k: withKids(node.k, newKids) };
  }
  return { ...app, root: walk(app.root) };
}

// --- Remove a node by id (immutable) ---
export function removeNode(app: App, id: string): App {
  function walk(node: Node): Node {
    const kids = kidsOf(node.k);
    if (kids.length === 0) return node;
    const newKids: ChildEntry[] = [];
    let changed = false;
    for (const c of kids) {
      if (c.id === id) {
        changed = true;
        continue;
      }
      const walked = walk({
        id: c.id,
        k: c.k,
        style: c.style,
        role: c.role,
      });
      if (walked.k !== c.k) changed = true;
      newKids.push(walked.k === c.k ? c : { ...c, k: walked.k });
    }
    if (!changed) return node;
    return { ...node, k: withKids(node.k, newKids) };
  }
  const newRoot = walk(app.root);
  if (newRoot === app.root) return app;
  return { ...app, root: newRoot };
}

// --- Add a child to a container node (immutable) ---
export function addChild(
  app: App,
  parentId: string,
  child: Node,
  index?: number,
): App {
  return updateNode(app, parentId, (node) => {
    const kids = kidsOf(node.k);
    const entry: ChildEntry = {
      id: child.id,
      pos: 'a0',
      k: child.k,
      style: child.style,
      role: child.role,
    };
    const newKids =
      index !== undefined
        ? [...kids.slice(0, index), entry, ...kids.slice(index)]
        : [...kids, entry];
    return { ...node, k: withKids(node.k, newKids) };
  });
}

// --- Patch style on a node ---
export function patchStyle(app: App, id: string, style: Partial<Style>): App {
  return updateNode(app, id, (node) => ({
    ...node,
    style: { ...node.style, ...style },
  }));
}

// --- Patch content (text/button label/input placeholder) ---
export function patchContent(
  app: App,
  id: string,
  patch: Partial<NodeKindData>,
): App {
  return updateNode(app, id, (node) => ({
    ...node,
    k: { ...node.k, ...patch } as NodeKindData,
  }));
}

// --- Count nodes ---
export function countNodes(app: App): number {
  let count = 0;
  function walk(k: NodeKindData) {
    count++;
    for (const c of kidsOf(k)) walk(c.k);
  }
  walk(app.root.k);
  return count;
}

// --- Create fresh nodes for the "add" palette ---
export function makeNode(kind: NodeKind, label?: string): Node {
  switch (kind) {
    case NodeKind.NText:
      return {
        id: nextId('t'),
        k: { kind: NodeKind.NText, content: label || 'New text' },
        style: { step: '1', fg: 'ink-90' },
        role: Role.RBody,
      };
    case NodeKind.NButton:
      return {
        id: nextId('b'),
        k: {
          kind: NodeKind.NButton,
          label: label || 'Click',
          act: { kind: 0, cell: nextId('c'), to: { kind: 2, b: false } },
        },
        style: {
          bg: 'ink-100',
          fg: 'paper-10',
          pad: SpaceRank.Within,
          radius: '8px',
          weight: '600',
        },
      };
    case NodeKind.NInput:
      return {
        id: nextId('i'),
        k: {
          kind: NodeKind.NInput,
          cell: nextId('c'),
          placeholder: label || 'Type here…',
        },
        style: {
          pad: SpaceRank.Within,
          border: '1px solid var(--ink-20)',
          radius: '6px',
        },
      };
    case NodeKind.NStack:
      return {
        id: nextId('s'),
        k: {
          kind: NodeKind.NStack,
          dir: Dir.DV,
          gap: SpaceRank.Within,
          kids: [],
        },
        style: { pad: SpaceRank.Within },
      };
    case NodeKind.NGrid:
      return {
        id: nextId('g'),
        k: {
          kind: NodeKind.NGrid,
          c: Cols.C3,
          gap: SpaceRank.Within,
          kids: [],
        },
        style: { pad: SpaceRank.Within },
      };
    case NodeKind.NImg:
      return {
        id: nextId('im'),
        k: { kind: NodeKind.NImg, src: '', alt: label || 'Image' },
        style: { media: true, radius: '8px' },
      };
    default:
      return {
        id: nextId('t'),
        k: { kind: NodeKind.NText, content: label || 'New text' },
        style: { step: '1', fg: 'ink-90' },
      };
  }
}
