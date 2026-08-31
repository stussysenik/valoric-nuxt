// ============================================================
// VALORIC LAYOUT SOLVER — the "still frame" engine
// A minimal flexbox solver. Box tree + viewport → geometry tree.
// Modeled on Yoga: resolves fill/auto/fixed sizing, gap, padding,
// margin, and alignment. No wrap, no min/max (v1 = the still).
//
// Coordinate contract:
//   - solve() returns a Rect tree. Each rect's (x,y,w,h) is the
//     box's CONTENT box, expressed in the PARENT's content space.
//   - The parent positions each child's content box; the child's
//     own margin is the spacing the parent reserves around it.
// ============================================================

import type { Align, Box, Dir, Insets, Length, Measure } from './ir';

// --- Output geometry ---
export interface Rect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  children?: Rect[];
}

// --- Solver options ---
export interface SolveOptions {
  /** Intrinsic size for 'auto' boxes with no measure fn (default 48). */
  intrinsic?: number;
  /** Content measure for 'auto' boxes (e.g. text/image intrinsics). */
  measure?: (id: string, box: Box) => Measure;
}

const zero = (): Insets => ({ top: 0, right: 0, bottom: 0, left: 0 });

// --- Axis helpers: read/write the right field for a given direction ---
function mainSize(box: Box, dir: Dir, w: number, h: number): number {
  return dir === 'row' ? w : h;
}
function crossSize(box: Box, dir: Dir, w: number, h: number): number {
  return dir === 'row' ? h : w;
}

/** Resolve a Length to a concrete size along an axis, given available space. */
function resolve(
  l: Length | undefined,
  available: number,
  intrinsic: number,
  dir: Dir,
  axis: 'main' | 'cross',
  box: Box,
  measure?: (id: string, box: Box) => Measure,
): number {
  const v = l ?? (axis === 'cross' ? { t: 'fill' } : { t: 'fill' });
  switch (v.t) {
    case 'px':
      return v.v;
    case 'fill':
      return Math.max(0, available);
    case 'auto': {
      const m = measure?.(id(box), box);
      if (axis === 'main') {
        const main = dir === 'row' ? m?.w : m?.h;
        return main ?? intrinsic;
      }
      const cr = dir === 'row' ? m?.h : m?.w;
      return cr ?? intrinsic;
    }
  }
}

const id = (box: Box): string => box.id;

/**
 * Solve a box tree into a geometry tree.
 * @param root    the box tree
 * @param viewport { w, h } — the root's allocated content size
 * @param options  intrinsic sizing + measure
 */
export function solve(
  root: Box,
  viewport: { w: number; h: number },
  options: SolveOptions = {},
): Rect {
  const intrinsic = options.intrinsic ?? 48;

  const place = (box: Box, W: number, H: number): Rect => {
    const dir = box.dir ?? 'col';
    const isRow = dir === 'row';
    const pad = box.pad ?? zero();
    const kids = box.children ?? [];

    // Inner space available for children (content minus this box's padding).
    const innerW = Math.max(0, W - pad.left - pad.right);
    const innerH = Math.max(0, H - pad.top - pad.bottom);

    if (kids.length === 0) {
      return { id: box.id, x: 0, y: 0, w: W, h: H };
    }

    const gap = box.gap ?? 0;

    // --- Pass 1: resolve each child's main-axis content size ---
    // mainLen = the child's requested main length (px/auto/fill)
    // We compute the child's margin-box main size = main content + margins.
    interface ChildLayout {
      box: Box;
      marginMain: number; // margin start + end along main
      mainContent: number; // resolved main content size
      fill: number; // flex factor (0 if not fill)
      crossContent: number; // resolved cross content size
      crossMargin: number; // margin along cross
    }

    const layouts: ChildLayout[] = [];
    let fixedMain = 0;
    let fillF = 0;
    const gapTotal = gap * (kids.length - 1);

    for (const child of kids) {
      const cm = child.margin ?? zero();
      const marginMain = isRow ? cm.left + cm.right : cm.top + cm.bottom;
      const crossMargin = isRow ? cm.top + cm.bottom : cm.left + cm.right;

      const mainLen = isRow ? child.w : child.h;
      const crossLen = isRow ? child.h : child.w;

      // Auto main uses intrinsic/measure; px is fixed; fill deferred.
      let mainContent = 0;
      let fill = 0;
      if (mainLen?.t === 'fill') {
        fill = mainLen.f ?? 1;
        fillF += fill;
      } else {
        mainContent = resolve(
          mainLen,
          isRow ? innerW : innerH,
          intrinsic,
          dir,
          'main',
          child,
          options.measure,
        );
        fixedMain += mainContent + marginMain;
      }

      // Cross content: fill/stretch → inner cross (deferred after we know it);
      // px/auto resolve now.
      let crossContent = 0;
      const crossIsFill = crossLen?.t === 'fill' || crossLen === undefined;
      if (crossIsFill) {
        crossContent = -1; // sentinel: stretch to inner cross
      } else {
        crossContent = resolve(
          crossLen,
          isRow ? innerH : innerW,
          intrinsic,
          dir,
          'cross',
          child,
          options.measure,
        );
      }

      layouts.push({
        box: child,
        marginMain,
        mainContent,
        fill,
        crossContent,
        crossMargin,
      });
    }

    // Available main space for content (after fixed children + gaps).
    const availMain = Math.max(
      0,
      (isRow ? innerW : innerH) - fixedMain - gapTotal,
    );

    // --- Pass 2: distribute remaining main space to fill children ---
    for (const l of layouts) {
      if (l.fill > 0) {
        l.mainContent = fillF > 0 ? (availMain * l.fill) / fillF : 0;
      }
    }

    // --- Cross-axis: resolve stretch, then position ---
    const innerCross = isRow ? innerH : innerW;
    const crossAlign = box.cross ?? 'stretch';

    // --- Position along main axis (main alignment) ---
    const totalMain = layouts.reduce(
      (s, l) => s + l.mainContent + l.marginMain,
      0,
    );
    const mainAlign = box.main ?? 'start';
    const mainGap = gap;
    const positions = alignMain(
      layouts.map((l) => l.mainContent + l.marginMain),
      isRow ? innerW : innerH,
      mainAlign,
      mainGap,
    );

    // --- Build child rects ---
    const children: Rect[] = layouts.map((l, i) => {
      const slotMain = l.mainContent + l.marginMain; // margin-box main
      const slotX = isRow ? positions[i] : 0;
      const slotY = isRow ? 0 : positions[i];

      // Child content box = slot minus child's margin.
      const childContentW = isRow
        ? l.mainContent
        : l.crossContent < 0
          ? innerCross - l.crossMargin
          : l.crossContent;
      const childContentH = isRow
        ? l.crossContent < 0
          ? innerCross - l.crossMargin
          : l.crossContent
        : l.mainContent;

      const childX = isRow
        ? slotX + (l.box.margin?.left ?? 0)
        : slotX + (l.box.margin?.top ?? 0);
      const childY = isRow
        ? slotY + (l.box.margin?.top ?? 0)
        : slotY + (l.box.margin?.left ?? 0);

      // Cross-axis alignment offset (when child doesn't stretch to fill).
      let crossOffset = 0;
      if (l.crossContent >= 0) {
        const crossSlot = isRow ? innerH : innerW;
        const used = l.crossContent + l.crossMargin;
        const free = crossSlot - used;
        crossOffset = crossAlignOffset(crossAlign, free);
      }

      let finalX = childX;
      let finalY = childY;
      if (isRow) finalY += crossOffset;
      else finalX += crossOffset;

      const childRect = place(
        l.box,
        Math.max(0, childContentW),
        Math.max(0, childContentH),
      );
      childRect.x = finalX + pad.left;
      childRect.y = finalY + pad.top;
      return childRect;
    });

    return { id: box.id, x: 0, y: 0, w: W, h: H, children };
  };

  return place(root, viewport.w, viewport.h);
}

// --- Main-axis alignment: returns each child's start position ---
function alignMain(
  sizes: number[],
  inner: number,
  align: Align,
  gap: number,
): number[] {
  const n = sizes.length;
  const total = sizes.reduce((s, v) => s + v, 0) + gap * (n - 1);
  const free = Math.max(0, inner - total);

  if (n === 0) return [];

  // gapBetween / gapOuter for between/around
  switch (align) {
    case 'start':
      return runningStart(sizes, gap, 0);
    case 'end':
      return runningStart(sizes, gap, free);
    case 'center':
      return runningStart(sizes, gap, free / 2);
    case 'between': {
      const g = n > 1 ? free / (n - 1) : 0;
      return runningStart(sizes, gap + g, 0);
    }
    case 'around': {
      const g = n > 0 ? free / n : 0;
      return runningStart(sizes, gap + g, g / 2);
    }
    case 'stretch':
      // stretch on main = start (cross does the stretching)
      return runningStart(sizes, gap, 0);
  }
}

function runningStart(sizes: number[], gap: number, offset: number): number[] {
  const out: number[] = [];
  let cursor = offset;
  for (let i = 0; i < sizes.length; i++) {
    out.push(cursor);
    cursor += sizes[i] + gap;
  }
  return out;
}

// --- Cross-axis alignment offset for a single child ---
function crossAlignOffset(align: Align, free: number): number {
  switch (align) {
    case 'start':
    case 'stretch':
      return 0;
    case 'end':
      return free;
    case 'center':
      return free / 2;
    case 'between':
    case 'around':
      return 0; // only meaningful with >1 child; single child = start
  }
}
