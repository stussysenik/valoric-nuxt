// ============================================================
// VALORIC RENDERER — IR Style → Uno CSS class string
// Maps the typed style model to atomic utility classes.
// ============================================================

import {
  Cols,
  Dir,
  NodeKind,
  type NodeKindData,
  Role,
  SpaceRank,
  type Style,
} from './ir';

// --- Step scale (typographic ranks) ---
const STEP_CLASSES: Record<string, string> = {
  '-2': 'text-xs leading-tight',
  '-1': 'text-sm leading-snug',
  '0': 'text-base leading-normal',
  '1': 'text-lg leading-relaxed',
  '2': 'text-xl leading-relaxed',
  '3': 'text-3xl leading-tight',
  '4': 'text-4xl leading-tight',
  '5': 'text-5xl leading-none',
  mono0: 'text-sm font-mono leading-snug',
  mono1: 'text-base font-mono leading-normal',
};

// --- Foreground colors (ink) ---
const FG_CLASSES: Record<string, string> = {
  'ink-10': 'text-gray-100',
  'ink-20': 'text-gray-200',
  'ink-30': 'text-gray-300',
  'ink-40': 'text-gray-400',
  'ink-50': 'text-gray-500',
  'ink-60': 'text-gray-600',
  'ink-70': 'text-gray-700',
  'ink-80': 'text-gray-800',
  'ink-90': 'text-gray-900',
  'ink-100': 'text-gray-950',
};

// --- Background colors ---
const BG_CLASSES: Record<string, string> = {
  'paper-10': 'bg-white',
  'paper-20': 'bg-gray-50',
  'ink-100': 'bg-gray-950',
  'ink-90': 'bg-gray-900',
};

// --- Space ranks → padding ---
const PAD_CLASSES: Record<number, string> = {
  [SpaceRank.Micro]: 'p-1',
  [SpaceRank.Inline]: 'px-3 py-2',
  [SpaceRank.Within]: 'p-4',
  [SpaceRank.GroupPad]: 'p-6',
  [SpaceRank.Between]: 'p-8',
  [SpaceRank.Sections]: 'py-16 px-6',
  [SpaceRank.Page]: 'p-12 md:p-16',
};

// --- Weight ---
const WEIGHT_CLASSES: Record<string, string> = {
  '400': 'font-normal',
  '500': 'font-medium',
  '600': 'font-semibold',
  '700': 'font-bold',
  '800': 'font-extrabold',
};

// --- Align ---
const ALIGN_CLASSES: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

// --- Radius ---
const RADIUS_CLASSES: Record<string, string> = {
  '4px': 'rounded',
  '6px': 'rounded-md',
  '8px': 'rounded-lg',
  '12px': 'rounded-xl',
  '9999px': 'rounded-full',
};

// --- Convert Style → class array ---
export function styleToClasses(style?: Style): string[] {
  if (!style) return [];
  const classes: string[] = [];

  if (style.step && STEP_CLASSES[style.step])
    classes.push(STEP_CLASSES[style.step]);
  if (style.fg && FG_CLASSES[style.fg]) classes.push(FG_CLASSES[style.fg]);
  if (style.bg && BG_CLASSES[style.bg]) classes.push(BG_CLASSES[style.bg]);
  if (style.pad !== undefined && PAD_CLASSES[style.pad])
    classes.push(PAD_CLASSES[style.pad]);
  if (style.weight && WEIGHT_CLASSES[style.weight])
    classes.push(WEIGHT_CLASSES[style.weight]);
  if (style.align && ALIGN_CLASSES[style.align])
    classes.push(ALIGN_CLASSES[style.align]);
  if (style.radius && RADIUS_CLASSES[style.radius])
    classes.push(RADIUS_CLASSES[style.radius]);
  if (style.family === 'mono') classes.push('font-mono');
  if (style.label) classes.push('v-label');
  if (style.media) classes.push('v-media');
  if (style.measure === 'text') classes.push('max-w-prose');
  if (style.shadow) classes.push(`shadow-${style.shadow}`);
  if (style.border) {
    if (style.border.includes('1px')) classes.push('border border-gray-200');
    else classes.push(`border ${style.border}`);
  }
  if (style.track) classes.push(`tracking-${style.track}`);

  return classes;
}

// --- Role → semantic element tag ---
export function roleToTag(role: Role): string {
  switch (role) {
    case Role.RHead:
      return 'h1';
    case Role.RSub:
      return 'h2';
    case Role.RBody:
      return 'p';
    case Role.RNote:
      return 'span';
    case Role.RNav:
      return 'nav';
    case Role.RItem:
      return 'div';
    case Role.RMedia:
      return 'figure';
    case Role.RVal:
      return 'data';
    default:
      return 'div';
  }
}

// --- NodeKind → container classes ---
export function nodeKindToClasses(k: NodeKindData): string[] {
  switch (k.kind) {
    case NodeKind.NStack:
      return k.dir === Dir.DH
        ? ['flex flex-row flex-wrap items-center gap-4']
        : ['flex flex-col gap-2'];
    case NodeKind.NGrid:
      return ['grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'];
    case NodeKind.NEach:
      return []; // rendered by parent
    case NodeKind.NScreen:
      return ['min-h-[60vh]'];
    default:
      return [];
  }
}

// --- Cols → grid column count ---
export function colsToClass(c: Cols): string {
  switch (c) {
    case Cols.C2:
      return 'grid-cols-2';
    case Cols.C3:
      return 'grid-cols-3';
    case Cols.C4:
      return 'grid-cols-4';
    case Cols.C6:
      return 'grid-cols-6';
  }
}

// --- Gap from SpaceRank ---
export function gapToClass(gap?: SpaceRank): string {
  if (gap === undefined) return 'gap-4';
  switch (gap) {
    case SpaceRank.Micro:
      return 'gap-1';
    case SpaceRank.Inline:
      return 'gap-2';
    case SpaceRank.Within:
      return 'gap-3';
    case SpaceRank.GroupPad:
      return 'gap-4';
    case SpaceRank.Between:
      return 'gap-6';
    case SpaceRank.Sections:
      return 'gap-12';
    case SpaceRank.Page:
      return 'gap-16';
  }
}
