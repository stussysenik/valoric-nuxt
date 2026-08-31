// ============================================================
// VALORIC LAYOUT IR — the geometric substrate
// Pure 2D box geometry. No semantics (no "button", no "text").
// This is the "still frame": position, order, size, gaps, margins.
// Composes with @valoric/kernel (semantic IR) — that says *what*,
// this says *where*. Modeled on Yoga's box model.
// ============================================================

// --- Flow direction ---
export type Dir = 'row' | 'col';

// --- Axis alignment ---
export type Align =
  | 'start'
  | 'center'
  | 'end'
  | 'between'
  | 'around'
  | 'stretch';

// --- Length: how a box sizes itself on one axis ---
//   px    → fixed points
//   fill  → absorb remaining space (flex factor = weight)
//   auto  → shrink to content (needs an intrinsic measure)
export type Length =
  | { t: 'px'; v: number }
  | { t: 'fill'; f?: number }
  | { t: 'auto' };

// --- Spacing shorthand ---
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// --- The box: the one primitive. Everything is a box of boxes. ---
export interface Box {
  id: string;
  dir?: Dir; // default 'col'
  main?: Align; // main-axis alignment (default 'start')
  cross?: Align; // cross-axis alignment (default 'stretch')
  w?: Length; // width (default 'fill')
  h?: Length; // height (default 'auto')
  gap?: number; // space between children (default 0)
  pad?: Insets; // inner spacing
  margin?: Insets; // outer spacing
  children?: Box[];
}

// --- Intrinsic measure for 'auto' sizing (content-driven) ---
export interface Measure {
  w?: number;
  h?: number;
}

// --- Constructors ---
export const px = (v: number): Length => ({ t: 'px', v });
export const fill = (f?: number): Length => ({ t: 'fill', f });
export const auto = (): Length => ({ t: 'auto' });

export const insets = (
  top: number,
  right: number = top,
  bottom: number = top,
  left: number = right,
): Insets => ({ top, right, bottom, left });

export const box = (
  id: string,
  opts: {
    dir?: Dir;
    main?: Align;
    cross?: Align;
    w?: Length;
    h?: Length;
    gap?: number;
    pad?: Insets;
    margin?: Insets;
    children?: Box[];
  } = {},
): Box => ({
  id,
  ...opts,
});
